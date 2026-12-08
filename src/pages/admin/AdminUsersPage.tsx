import { FC, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text } from "smarthr-ui";
import { searchAdminUsers } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import { Loading } from "../../components/common/Loading";
import {
  ADMIN_ROLE_LABEL,
  USER_STATUS_LABEL,
  emptyUserSearch,
  type AdminUserRow,
  type AdminUserSearchParams,
  type UserStatus,
} from "../../types/admin";
import { decodeEscaped, formatDateTime } from "../../utils/format";

const PAGE_SIZE = 20;

const STATUS_OPTIONS: { value: UserStatus; label: string }[] = [
  { value: "active", label: USER_STATUS_LABEL.active },
  { value: "suspended", label: USER_STATUS_LABEL.suspended },
  { value: "withdrawn", label: USER_STATUS_LABEL.withdrawn },
];
const SORT_OPTIONS = [
  { value: "created_at", label: "登録日時" },
  { value: "last_login_at", label: "最終ログイン" },
];
const ORDER_OPTIONS = [
  { value: "desc", label: "降順(新しい順・Z→A)" },
  { value: "asc", label: "昇順(古い順・A→Z)" },
];

/** ユーザーの検索・一覧。キーワードだけ・ステータスだけでも検索できる */
export const AdminUsersPage: FC = () => {
  const [draft, setDraft] = useState<AdminUserSearchParams>(emptyUserSearch);
  const [search, setSearch] = useState<AdminUserSearchParams>(emptyUserSearch);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminUserRow[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  const load = useCallback(async () => {
    const current = ++seq.current;
    setIsLoading(true);
    setError(null);
    try {
      const r = await searchAdminUsers(search, page, PAGE_SIZE);
      if (current !== seq.current) return;
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      if (current !== seq.current) return;
      setItems([]);
      setTotal(0);
      setError(getApiErrorMessage(e, "ユーザーを取得できませんでした。"));
    } finally {
      if (current === seq.current) setIsLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const update = <K extends keyof AdminUserSearchParams>(k: K, v: AdminUserSearchParams[K]) =>
    setDraft((p) => ({ ...p, [k]: v }));
  const toggleStatus = (s: UserStatus) =>
    setDraft((p) => ({
      ...p,
      status: p.status.includes(s) ? p.status.filter((x) => x !== s) : [...p.status, s],
    }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(draft);
  };
  const reset = () => {
    setDraft(emptyUserSearch);
    setPage(1);
    setSearch(emptyUserSearch);
  };
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section aria-labelledby="users-title">
      <Stack gap={1.5}>
        <h2 id="users-title" className="admin-h2">
          ユーザー
        </h2>
        <form onSubmit={submit} className="admin-search" aria-label="ユーザーの検索">
          <Stack gap={1}>
            <Cluster gap={1} align="end">
              <FormControl
                label="キーワード"
                helpMessage="ユーザー名またはメールアドレス(完全一致)、またはユーザーID。空白区切りで、すべてに当てはまるものを探します(個人情報は暗号化して保存しているため、部分一致はできません)"
              >
                <Input
                  name="keyword"
                  value={draft.keyword}
                  maxLength={50}
                  onChange={(e) => update("keyword", e.target.value)}
                />
              </FormControl>
              <FormControl label="除外キーワード">
                <Input
                  name="exclude"
                  value={draft.exclude}
                  maxLength={250}
                  onChange={(e) => update("exclude", e.target.value)}
                />
              </FormControl>
            </Cluster>
            <fieldset className="admin-fieldset">
              <legend>利用ステータス</legend>
              <Cluster gap={1}>
                {STATUS_OPTIONS.map((o) => (
                  <label key={o.value} className="admin-check">
                    <input
                      type="checkbox"
                      checked={draft.status.includes(o.value)}
                      onChange={() => toggleStatus(o.value)}
                    />{" "}
                    {o.label}
                  </label>
                ))}
              </Cluster>
            </fieldset>
            <details className="search-more">
              <summary>登録日・並べ替え</summary>
              <Cluster gap={1} align="end">
                <FormControl label="登録日(開始)">
                  <Input type="datetime-local" name="from" value={draft.from} onChange={(e) => update("from", e.target.value)} />
                </FormControl>
                <FormControl label="登録日(終了)">
                  <Input type="datetime-local" name="to" value={draft.to} onChange={(e) => update("to", e.target.value)} />
                </FormControl>
                <FormControl label="並べ替えの項目">
                  <Select
                    name="sort"
                    options={SORT_OPTIONS}
                    value={draft.sort}
                    onChangeValue={(v) => update("sort", v as AdminUserSearchParams["sort"])}
                  />
                </FormControl>
                <FormControl label="順序">
                  <Select
                    name="order"
                    options={ORDER_OPTIONS}
                    value={draft.order}
                    onChangeValue={(v) => update("order", v as "asc" | "desc")}
                  />
                </FormControl>
              </Cluster>
            </details>
            <Cluster gap={1}>
              <Button type="submit" variant="primary" size="S">
                検索
              </Button>
              <Button type="button" size="S" onClick={reset}>
                条件をクリア
              </Button>
            </Cluster>
          </Stack>
        </form>
        {error && (
          <ResponseMessage status="error" role="alert">
            {error}
          </ResponseMessage>
        )}
        {isLoading && items.length === 0 ? (
          <Loading />
        ) : !error && items.length === 0 ? (
          <Text color="TEXT_GREY">該当するユーザーはいません。</Text>
        ) : (
          <>
            <Text size="S" color="TEXT_GREY">
              {total}件
            </Text>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th scope="col">ユーザー名</th>
                    <th scope="col">メールアドレス</th>
                    <th scope="col">ステータス</th>
                    <th scope="col">権限</th>
                    <th scope="col">登録日時</th>
                    <th scope="col">最終ログイン</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((u) => (
                    <tr key={u.id}>
                      <th scope="row">
                        <Link to={`/admin/users/${u.id}`}>{decodeEscaped(u.username)}</Link>
                      </th>
                      <td>{u.email}</td>
                      <td>
                        <span className={`status-chip status-chip--${u.status}`}>{USER_STATUS_LABEL[u.status]}</span>
                      </td>
                      <td>{u.role ? ADMIN_ROLE_LABEL[u.role] : "—"}</td>
                      <td>{formatDateTime(u.created_at)}</td>
                      <td>{u.last_login_at ? formatDateTime(u.last_login_at) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
    </section>
  );
};

export default AdminUsersPage;
