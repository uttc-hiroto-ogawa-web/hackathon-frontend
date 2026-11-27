import { FC, useCallback, useEffect, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text, Textarea } from "smarthr-ui";
import { fetchAdminNotices, searchAdminUsers, sendNotice } from "../../api/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "../../api/client";
import { useAdmin } from "../../components/admin/AdminLayout";
import { Loading } from "../../components/common/Loading";
import { useUnsavedGuard } from "../../hooks/useUnsavedGuard";
import { emptyUserSearch, type AdminNotice, type AdminUserRow } from "../../types/admin";
import { decodeEscaped, formatDateTime } from "../../utils/format";

const TARGET_OPTIONS = [
  { value: "all", label: "全ユーザー" },
  { value: "user", label: "特定のユーザー" },
];

/** 運営からのお知らせの送信(管理運用者のみ)と、送信済みの一覧 */
export const AdminNoticesPage: FC = () => {
  const { canEdit, runSensitive } = useAdmin();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [target, setTarget] = useState<"all" | "user">("all");
  const [sendEmail, setSendEmail] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [candidates, setCandidates] = useState<AdminUserRow[]>([]);
  const [picked, setPicked] = useState<AdminUserRow | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminNotice[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const PAGE_SIZE = 20;

  const load = useCallback(async () => {
    try {
      const r = await fetchAdminNotices(page, PAGE_SIZE);
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      setError(getApiErrorMessage(e, "お知らせの一覧を取得できませんでした。"));
    } finally {
      setIsLoading(false);
    }
  }, [page]);
  useEffect(() => {
    void load();
  }, [load]);

  // 書きかけのお知らせがあるまま離れようとしたら確認する
  useUnsavedGuard(canEdit && (title !== "" || body !== ""));

  const findUsers = async () => {
    if (keyword.trim() === "") return;
    try {
      const r = await searchAdminUsers({ ...emptyUserSearch, keyword, status: ["active", "suspended"] }, 1, 10);
      setCandidates(r.items);
    } catch (err) {
      setError(getApiErrorMessage(err, "ユーザーを検索できませんでした。"));
    }
  };

  const send = async () => {
    setError(null);
    setNotice(null);
    if (target === "user" && !picked) {
      setError("送り先のユーザーを選んでください。");
      return;
    }
    const where = target === "all" ? "全ユーザー" : `${decodeEscaped(picked?.username)} さん`;
    if (!window.confirm(`${where}にお知らせを送信します。送信後は取り消せません。よろしいですか?${sendEmail ? "\n(登録のメールアドレスにも送信します)" : ""}`)) return;
    setSending(true);
    try {
      const r = await runSensitive(() =>
        sendNotice({ title, body, target, user_id: picked?.id, send_email: sendEmail }),
      );
      setNotice(`送信しました。(メール送信待ち: ${r.emails_queued}件)`);
      setTitle("");
      setBody("");
      setPicked(null);
      setCandidates([]);
      setKeyword("");
      setPage(1);
      await load();
    } catch (err) {
      const code = getApiErrorCode(err);
      setError(code === "MAIL_NOT_CONFIGURED" ? "メールの送信設定がされていないため、メールつきでは送れません。" : getApiErrorMessage(err, "送信できませんでした。"));
    } finally {
      setSending(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section aria-labelledby="notices-title">
      <Stack gap={1.5}>
        <h2 id="notices-title" className="admin-h2">
          お知らせ
        </h2>
        {error && (
          <ResponseMessage status="error" role="alert">
            {error}
          </ResponseMessage>
        )}
        {notice && (
          <ResponseMessage status="success" role="status">
            {notice}
          </ResponseMessage>
        )}
        {canEdit && (
          <div className="profile-card">
            <Stack gap={1}>
              <h3 className="admin-h3">お知らせを送る</h3>
              <FormControl label="送り先">
                <Select
                  name="target"
                  options={TARGET_OPTIONS}
                  value={target}
                  onChangeValue={(v) => {
                    setTarget(v as "all" | "user");
                    setPicked(null);
                  }}
                />
              </FormControl>
              {target === "user" && (
                <Stack gap={0.5}>
                  <Cluster gap={1} align="end">
                    <FormControl label="ユーザーを検索">
                      <Input name="keyword" value={keyword} maxLength={50} onChange={(e) => setKeyword(e.target.value)} />
                    </FormControl>
                    <Button size="S" onClick={() => void findUsers()}>
                      検索
                    </Button>
                  </Cluster>
                  {picked && <Text>送り先: {decodeEscaped(picked.username)}</Text>}
                  <ul className="admin-candidates">
                    {candidates.map((u) => (
                      <li key={u.id}>
                        <Cluster gap={1} align="center">
                          <span>{decodeEscaped(u.username)}</span>
                          <Button size="S" onClick={() => setPicked(u)}>
                            選ぶ
                          </Button>
                        </Cluster>
                      </li>
                    ))}
                  </ul>
                </Stack>
              )}
              <FormControl label="タイトル(60文字まで)">
                <Input name="title" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
              </FormControl>
              <FormControl label="本文(2000文字まで)">
                <Textarea name="body" value={body} maxLength={2000} rows={6} onChange={(e) => setBody(e.target.value)} />
              </FormControl>
              <label className="admin-check">
                <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />{" "}
                登録のメールアドレスにも送る(送信専用のアドレスから送られます)
              </label>
              <div>
                <Button variant="primary" size="S" loading={sending} onClick={() => void send()}>
                  送信
                </Button>
              </div>
            </Stack>
          </div>
        )}

        <h3 className="admin-h3">送信済みのお知らせ</h3>
        {isLoading ? (
          <Loading />
        ) : items.length === 0 ? (
          <Text color="TEXT_GREY">まだ送信したお知らせはありません。</Text>
        ) : (
          <ul className="log-list">
            {items.map((n) => (
              <li key={n.id}>
                <details className="log-item">
                  <summary>
                    <span className="log-icon" role="img" aria-label="お知らせ">
                      📢
                    </span>
                    <time className="log-time">{formatDateTime(n.created_at)}</time>
                    <span className="log-user">{n.target_type === "all" ? "全ユーザー" : decodeEscaped(n.target_username)}</span>
                    <span className="log-summary">{decodeEscaped(n.title)}</span>
                  </summary>
                  <p className="notice-body">{decodeEscaped(n.body)}</p>
                  <Text size="S" color="TEXT_GREY">
                    送信者: {decodeEscaped(n.created_by_name)} / 既読 {n.read_count}人 / メール: {n.send_email ? "送信" : "なし"}
                  </Text>
                </details>
              </li>
            ))}
          </ul>
        )}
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
      </Stack>
    </section>
  );
};

export default AdminNoticesPage;
