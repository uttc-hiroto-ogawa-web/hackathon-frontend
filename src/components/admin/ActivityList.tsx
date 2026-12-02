import { FC, useCallback, useEffect, useRef, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { getApiErrorMessage } from "../../api/client";
import { revealMessage, searchActivities } from "../../api/adminApi";
import {
  ACTIVITY_CATEGORIES,
  emptyActivitySearch,
  type ActivityRow,
  type ActivitySearchParams,
} from "../../types/admin";
import { decodeEscaped, formatDateTime } from "../../utils/format";
import { Loading } from "../common/Loading";
import { useAdmin } from "./AdminLayout";
import { ActivitySearchForm } from "./ActivitySearchForm";

const PAGE_SIZE = 20;

const iconOf = (row: ActivityRow): { icon: string; label: string } => {
  if (row.type === "purchase") return { icon: "🛒", label: "購入" };
  if (row.type === "sale") return { icon: "💴", label: "売却" };
  if (row.type === "message") return { icon: "✉️", label: "メッセージ" };
  const c = ACTIVITY_CATEGORIES.find((x) => x.value === row.category);
  return c ? { icon: c.icon, label: c.label } : { icon: "📄", label: "その他" };
};

const statusClass = (status: number): string =>
  status >= 500 ? "log-status log-status--error" : status >= 400 ? "log-status log-status--warn" : "log-status";

/** 結果の表示用。メッセージの送信は、送信の操作(201)と、保存されたメッセージの記録(200)の2つを併記する */
const statusesOf = (row: ActivityRow): number[] => {
  const list: number[] = [];
  if (row.status > 0) list.push(row.status);
  if (row.extra_status && row.extra_status > 0) list.push(row.extra_status);
  return list;
};

/** メッセージの送信の行か(送信の操作 HTTP 201 と、保存されたメッセージの記録 HTTP 200 の2項目を持つ) */
const isSendRow = (row: ActivityRow): boolean => row.type === "message" && !!row.extra_status && row.extra_status > 0;

/** 本文を表示できる行か(メッセージの行。送信・受信のどちらも。全体の操作ログでも、ユーザーの利用履歴でも) */
const revealTarget = (row: ActivityRow, userId?: number): { userId: number } | null => {
  if (row.type !== "message" || !row.id.startsWith("message:")) return null;
  // ユーザーの利用履歴では、そのユーザー。全体の操作ログでは、行の操作者(=送信者)
  const target = userId ?? row.user_id;
  return target ? { userId: target } : null;
};

/** メッセージの本文を、理由を入力して表示する(管理運用者のみ。理由は操作ログに残る) */
const RevealMessageBox: FC<{ userId: number; row: ActivityRow }> = ({ userId, row }) => {
  // 本文の表示には、操作のたびに理由の入力と、パスワードの再入力(再ログイン)が必要(どのログ画面でも同じ)
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { runSensitive } = useAdmin();
  const messageId = Number(row.id.split(":")[1]);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const msg = await runSensitive(() => revealMessage(userId, messageId, reason));
      setContent(decodeEscaped(msg.content));
    } catch (e) {
      setError(getApiErrorMessage(e, "本文を取得できませんでした。"));
    } finally {
      setBusy(false);
    }
  };

  if (content !== null) {
    return <p className="log-reveal">{content}</p>;
  }
  if (!open) {
    return (
      <Button size="S" onClick={() => setOpen(true)}>
        本文を表示する(理由の入力が必要)
      </Button>
    );
  }
  return (
    <Stack gap={0.5}>
      <FormControl
        label="表示する理由(3〜200文字)"
        helpMessage="メッセージの本文は個人情報です。理由は操作ログに記録されます。"
      >
        <Input name="reason" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
      </FormControl>
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      <Cluster gap={1}>
        <Button size="S" variant="primary" loading={busy} onClick={() => void submit()}>
          本文を表示
        </Button>
        <Button size="S" onClick={() => setOpen(false)}>
          やめる
        </Button>
      </Cluster>
    </Stack>
  );
};

type Props = {
  /** 指定すると、そのユーザーの利用履歴。指定しないと、全ユーザーの操作ログ */
  userId?: number;
  /** メッセージ本文の表示ボタンを出すか(管理運用者のみ。全体の操作ログでも、ユーザーの利用履歴でも同じ) */
  canReveal?: boolean;
};

/**
 * 操作ログ・利用履歴の検索+一覧。
 * 1件ずつ折りたたまれていて、開くと詳細(IP・ブラウザ・結果など)が見られる。種類ごとのアイコンつき。
 */
export const ActivityList: FC<Props> = ({ userId, canReveal = false }) => {
  const [search, setSearch] = useState<ActivitySearchParams>(emptyActivitySearch);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<ActivityRow[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const current = ++seq.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await searchActivities(search, page, userId, PAGE_SIZE);
      if (current !== seq.current) return;
      setItems(result.items);
      setTotal(result.total);
    } catch (e) {
      if (current !== seq.current) return;
      setItems([]);
      setTotal(0);
      setError(getApiErrorMessage(e, "ログを取得できませんでした。"));
    } finally {
      if (current === seq.current) setIsLoading(false);
    }
  }, [search, page, userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSearch = (next: ActivitySearchParams) => {
    setPage(1);
    setSearch(next);
  };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Stack gap={1.5}>
      <ActivitySearchForm value={search} onSearch={onSearch} userScoped={userId !== undefined} />
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {isLoading && items.length === 0 ? (
        <Loading />
      ) : !error && items.length === 0 ? (
        <Text color="TEXT_GREY">該当するログはありません。</Text>
      ) : (
        <>
          <Text size="S" color="TEXT_GREY">
            {total}件
          </Text>
          <ul className="log-list">
            {items.map((row) => {
              const { icon, label } = iconOf(row);
              const reveal = canReveal ? revealTarget(row, userId) : null;
              return (
                <li key={row.id}>
                  <details className="log-item">
                    <summary>
                      <span className="log-icon" role="img" aria-label={label} title={label}>
                        {icon}
                      </span>
                      <time className="log-time">{formatDateTime(row.at)}</time>
                      {row.username && <span className="log-user">{decodeEscaped(row.username)}</span>}
                      <span className="log-summary">{decodeEscaped(row.summary)}</span>
                      {isSendRow(row) ? (
                        <>
                          <span className={statusClass(row.status)} title="送信の操作(POST /api/messages)の結果">
                            送信 {row.status}
                          </span>
                          <span className={statusClass(row.extra_status ?? 0)} title="保存されたメッセージの記録の結果">
                            記録 {row.extra_status}
                          </span>
                        </>
                      ) : (
                        statusesOf(row).map((s) => (
                          <span key={s} className={statusClass(s)}>
                            {s}
                          </span>
                        ))
                      )}
                    </summary>
                    <dl className="log-detail">
                      <dt>日時</dt>
                      <dd>{new Date(row.at).toLocaleString("ja-JP")}</dd>
                      <dt>種類</dt>
                      <dd>
                        {icon} {label}
                      </dd>
                      <dt>ユーザー</dt>
                      <dd>
                        {row.username ? decodeEscaped(row.username) : "(未ログイン)"}
                        {row.user_id ? `(ID: ${row.user_id})` : ""}
                      </dd>
                      {isSendRow(row) ? (
                        <>
                          {/* 1つのログに、2つの項目を表示する(従来の2つのログの情報を、そのまま全て残す) */}
                          <dt className="log-part">① 送信の操作</dt>
                          <dd>メッセージを送信</dd>
                          <dt>操作</dt>
                          <dd className="log-mono">{row.action}</dd>
                          <dt>結果</dt>
                          <dd>HTTP {row.status}</dd>
                          {row.ip && (
                            <>
                              <dt>IPアドレス</dt>
                              <dd className="log-mono">{row.ip}</dd>
                            </>
                          )}
                          {row.user_agent && (
                            <>
                              <dt>ブラウザ</dt>
                              <dd className="log-mono">{row.user_agent}</dd>
                            </>
                          )}
                          <dt className="log-part">② 保存されたメッセージの記録</dt>
                          <dd>{decodeEscaped(row.summary)}</dd>
                          <dt>結果</dt>
                          <dd>HTTP {row.extra_status}</dd>
                          {row.detail && (
                            <>
                              <dt>詳細</dt>
                              <dd>{decodeEscaped(row.detail)}</dd>
                            </>
                          )}
                        </>
                      ) : (
                        <>
                      {row.action && (
                        <>
                          <dt>操作</dt>
                          <dd className="log-mono">{row.action}</dd>
                        </>
                      )}
                      {statusesOf(row).length > 0 && (
                        <>
                          <dt>結果</dt>
                          <dd>
                            {statusesOf(row)
                              .map((s) => `HTTP ${s}`)
                              .join(" / ")}
                            {row.extra_status ? "(送信の操作 / 保存されたメッセージの記録)" : ""}
                          </dd>
                        </>
                      )}
                      {row.ip && (
                        <>
                          <dt>IPアドレス</dt>
                          <dd className="log-mono">{row.ip}</dd>
                        </>
                      )}
                      {row.user_agent && (
                        <>
                          <dt>ブラウザ</dt>
                          <dd className="log-mono">{row.user_agent}</dd>
                        </>
                      )}
                      {row.detail && (
                        <>
                          <dt>詳細</dt>
                          <dd>{decodeEscaped(row.detail)}</dd>
                        </>
                      )}
                        </>
                      )}
                      <dt>ログID</dt>
                      <dd className="log-mono">{row.id}</dd>
                    </dl>
                    {reveal && <RevealMessageBox userId={reveal.userId} row={row} />}
                  </details>
                </li>
              );
            })}
          </ul>
          {totalPages > 1 && (
            <Cluster justify="center" align="center" gap={1}>
              <Button size="S" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                前へ
              </Button>
              <Text>
                {page} / {totalPages}
              </Text>
              <Button size="S" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                次へ
              </Button>
            </Cluster>
          )}
        </>
      )}
    </Stack>
  );
};

export default ActivityList;
