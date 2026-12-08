import { FC, FormEvent, useCallback, useEffect, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { fetchAdmins, saveAdminRoles, searchAdminUsers } from "../../api/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "../../api/client";
import { useAdmin } from "../../components/admin/AdminLayout";
import { Loading } from "../../components/common/Loading";
import { useUnsavedGuard } from "../../hooks/useUnsavedGuard";
import {
  ADMIN_ROLE_LABEL,
  emptyUserSearch,
  type AdminEntry,
  type AdminRole,
  type AdminUserRow,
} from "../../types/admin";
import { decodeEscaped } from "../../utils/format";

type Staged = Record<number, AdminRole | "">;

const ERRORS: Record<string, string> = {
  LAST_OPERATOR: "管理運用者が1人もいなくなる変更はできません。",
  CHANGE_SELF: "自分自身の権限は変更できません。",
};

/**
 * 管理者の権限の付与・変更・剥奪(管理運用者のみ)。管理閲覧者は一覧を見るだけ。
 * 変更は一覧に仮置きされ、「保存」を押すまで反映されない。
 */
export const AdminRolesPage: FC = () => {
  const { canEdit, runSensitive } = useAdmin();
  const [admins, setAdmins] = useState<AdminEntry[]>([]);
  const [staged, setStaged] = useState<Staged>({});
  const [candidates, setCandidates] = useState<AdminUserRow[]>([]);
  const [keyword, setKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setAdmins(await fetchAdmins());
      setError(null);
    } catch (e) {
      setError(getApiErrorMessage(e, "管理者の一覧を取得できませんでした。"));
    } finally {
      setIsLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const isDirty = Object.keys(staged).length > 0;
  useUnsavedGuard(isDirty);

  const stage = (userId: number, role: AdminRole | "", current: AdminRole | "") =>
    setStaged((prev) => {
      const next = { ...prev };
      if (role === current) delete next[userId];
      else next[userId] = role;
      return next;
    });

  const unstage = (userId: number) =>
    setStaged((prev) => {
      const next = { ...prev };
      delete next[userId];
      return next;
    });

  const search = async (e: FormEvent) => {
    e.preventDefault();
    if (keyword.trim() === "") {
      setCandidates([]);
      return;
    }
    try {
      const r = await searchAdminUsers({ ...emptyUserSearch, keyword, status: ["active"] }, 1, 10);
      setCandidates(r.items.filter((u) => !u.role));
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err, "ユーザーを検索できませんでした。"));
    }
  };

  const nameOf = (id: number): string => {
    const a = admins.find((x) => x.user_id === id);
    if (a) return decodeEscaped(a.username);
    const c = candidates.find((x) => x.id === id);
    return c ? decodeEscaped(c.username) : `ID ${id}`;
  };

  const save = async () => {
    const lines = Object.entries(staged).map(([id, role]) => {
      const wasAdmin = admins.some((x) => x.user_id === Number(id));
      // 一般のユーザーが管理者になると、出品中の商品はすべて取り消される(管理者は出品・購入・いいねができない)
      const cancelNote = role && !wasAdmin ? "(出品中の商品は、すべて取り消されます)" : "";
      return `・${nameOf(Number(id))}: ${role ? ADMIN_ROLE_LABEL[role] + "にする" : "管理者の権限を外す"}${cancelNote}`;
    });
    if (!window.confirm(`次の内容で保存します。よろしいですか?\n\n${lines.join("\n")}`)) return;
    setSaving(true);
    setError(null);
    try {
      await runSensitive(() =>
        saveAdminRoles(Object.entries(staged).map(([id, role]) => ({ user_id: Number(id), role }))),
      );
      setStaged({});
      setCandidates([]);
      setKeyword("");
      setNotice("保存しました。");
      await load();
    } catch (err) {
      const code = getApiErrorCode(err);
      setError((code && ERRORS[code]) || getApiErrorMessage(err, "保存できませんでした。"));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <Loading />;

  return (
    <section aria-labelledby="roles-title">
      <Stack gap={1.5}>
        <h2 id="roles-title" className="admin-h2">
          管理者の権限
        </h2>
        <Text size="S" color="TEXT_GREY">
          管理運用者はすべての操作ができ、管理閲覧者は閲覧だけができます。権限の変更ができるのは管理運用者だけです。
          管理者のアカウントは、出品・購入・いいねができません。一般のユーザーを管理者にすると、そのユーザーが出品中の商品(未売却)は、すべて取り消されます。
        </Text>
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
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">ユーザー名</th>
                <th scope="col">メールアドレス</th>
                <th scope="col">権限</th>
                {canEdit && <th scope="col">変更</th>}
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => {
                const pending = staged[a.user_id];
                return (
                  <tr key={a.user_id} className={pending !== undefined ? "is-staged" : undefined}>
                    <th scope="row">{decodeEscaped(a.username)}</th>
                    <td>{a.email}</td>
                    <td>
                      {ADMIN_ROLE_LABEL[a.role]}
                      {pending !== undefined && (
                        <strong> → {pending ? ADMIN_ROLE_LABEL[pending] : "権限を外す"}(未保存)</strong>
                      )}
                    </td>
                    {canEdit && (
                      <td>
                        <Cluster gap={0.5}>
                          <Button size="S" onClick={() => stage(a.user_id, a.role === "operator" ? "viewer" : "operator", a.role)}>
                            {a.role === "operator" ? "管理閲覧者にする" : "管理運用者にする"}
                          </Button>
                          <Button size="S" onClick={() => stage(a.user_id, "", a.role)}>
                            権限を外す
                          </Button>
                          {pending !== undefined && (
                            <Button size="S" onClick={() => unstage(a.user_id)}>
                              取り消し
                            </Button>
                          )}
                        </Cluster>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {canEdit && (
          <>
            <form onSubmit={(e) => void search(e)} aria-label="権限を付けるユーザーの検索">
              <Stack gap={1}>
                <h3 className="admin-h3">権限を付与する</h3>
                <Cluster gap={1} align="end">
                  <FormControl label="ユーザーを検索" helpMessage="ユーザー名またはメールアドレス(完全一致)、またはユーザーID(利用中のユーザーだけ)">
                    <Input name="keyword" value={keyword} maxLength={50} onChange={(e) => setKeyword(e.target.value)} />
                  </FormControl>
                  <Button type="submit" size="S">
                    検索
                  </Button>
                </Cluster>
              </Stack>
            </form>
            {candidates.length > 0 && (
              <ul className="admin-candidates">
                {candidates.map((u) => (
                  <li key={u.id}>
                    <Cluster gap={1} align="center">
                      <span>
                        {decodeEscaped(u.username)}({u.email})
                        {staged[u.id] !== undefined && <strong> → {ADMIN_ROLE_LABEL[staged[u.id] as AdminRole]}(未保存)</strong>}
                      </span>
                      <Button size="S" onClick={() => stage(u.id, "viewer", "")}>
                        管理閲覧者にする
                      </Button>
                      <Button size="S" onClick={() => stage(u.id, "operator", "")}>
                        管理運用者にする
                      </Button>
                    </Cluster>
                  </li>
                ))}
              </ul>
            )}
            <Cluster gap={1}>
              <Button variant="primary" size="S" disabled={!isDirty} loading={saving} onClick={() => void save()}>
                保存
              </Button>
              <Button
                size="S"
                disabled={!isDirty || saving}
                onClick={() => {
                  if (window.confirm("変更を破棄しますか?")) setStaged({});
                }}
              >
                変更を破棄
              </Button>
              {isDirty && <Text size="S">未保存の変更が{Object.keys(staged).length}件あります。</Text>}
            </Cluster>
          </>
        )}
      </Stack>
    </section>
  );
};

export default AdminRolesPage;
