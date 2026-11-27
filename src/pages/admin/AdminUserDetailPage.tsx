import { FC, useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text } from "smarthr-ui";
import { fetchAdminUser, updateAdminUser } from "../../api/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "../../api/client";
import { ActivityList } from "../../components/admin/ActivityList";
import { useAdmin } from "../../components/admin/AdminLayout";
import { Avatar } from "../../components/common/Avatar";
import { Loading } from "../../components/common/Loading";
import { useUnsavedGuard } from "../../hooks/useUnsavedGuard";
import {
  ADMIN_ROLE_LABEL,
  USER_STATUS_LABEL,
  type AdminUserDetail,
  type UserStatus,
} from "../../types/admin";
import { decodeEscaped, formatDateTime } from "../../utils/format";

const STATUS_OPTIONS = (Object.keys(USER_STATUS_LABEL) as UserStatus[]).map((s) => ({
  value: s,
  label: USER_STATUS_LABEL[s],
}));

const when = (v: string | null): string => (v ? formatDateTime(v) : "—");

const ERROR_BY_CODE: Record<string, string> = {
  CHANGE_SELF: "自分自身のアカウントは変更できません。",
  TARGET_IS_ADMIN: "管理者のアカウントは変更できません。先に管理者の権限を外してください。",
  NO_PASSWORD_PROVIDER: "このアカウントはメールアドレスとパスワードでのログインではないため、パスワードの再設定はできません。",
  MAIL_NOT_CONFIGURED: "メールの送信設定がされていないため、パスワード再設定のメールを送れません。",
};

/**
 * ユーザーの詳細(登録状況・利用状況・プロフィール・利用履歴)と、アカウントの変更。
 * 変更は「設定変更」を押して編集モードに入り、「保存」を押すまで反映されない。
 * 未保存の変更があるまま他のページへ移ろうとすると、確認が出る(移動をやめて、ここに留まれる)。
 */
export const AdminUserDetailPage: FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const id = Number(userId);
  const { canEdit, runSensitive } = useAdmin();
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 編集中の下書き(「保存」を押すまで、サーバーには送らない)
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<UserStatus>("active");
  const [sendReset, setSendReset] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!Number.isInteger(id) || id <= 0) {
      setError("ユーザーが見つかりません。");
      setIsLoading(false);
      return;
    }
    try {
      setUser(await fetchAdminUser(id));
      setError(null);
    } catch (e) {
      setError(getApiErrorCode(e) === "USER_NOT_FOUND" ? "ユーザーが見つかりません。" : getApiErrorMessage(e, "ユーザーを取得できませんでした。"));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const isDirty = editing && user !== null && (status !== user.status || sendReset);
  useUnsavedGuard(isDirty);

  const startEdit = () => {
    if (!user) return;
    setStatus(user.status);
    setSendReset(false);
    setReason("");
    setSaveError(null);
    setNotice(null);
    setEditing(true);
  };
  const cancelEdit = () => {
    if (isDirty && !window.confirm("変更を破棄しますか?")) return;
    setEditing(false);
  };

  const save = async () => {
    if (!user) return;
    const lines: string[] = [];
    if (status !== user.status) {
      lines.push(`・利用ステータス: ${USER_STATUS_LABEL[user.status]} → ${USER_STATUS_LABEL[status]}`);
    }
    if (sendReset) lines.push("・パスワード再設定のメールを本人に送る");
    if (lines.length === 0) {
      setSaveError("変更された項目がありません。");
      return;
    }
    if (!window.confirm(`次の内容で保存します。よろしいですか?\n\n${lines.join("\n")}\n\n理由: ${reason}`)) return;
    setSaving(true);
    setSaveError(null);
    try {
      const r = await runSensitive(() =>
        updateAdminUser(user.id, {
          status: status !== user.status ? status : undefined,
          send_password_reset: sendReset || undefined,
          reason,
        }),
      );
      setEditing(false);
      setNotice(r.password_reset_queued ? "保存しました。パスワード再設定のメールを送信待ちにしました。" : "保存しました。");
      await load();
    } catch (e) {
      const code = getApiErrorCode(e);
      setSaveError((code && ERROR_BY_CODE[code]) || getApiErrorMessage(e, "保存できませんでした。"));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <Loading />;
  if (error || !user) {
    return (
      <Stack gap={1}>
        <ResponseMessage status="error" role="alert">
          {error ?? "ユーザーが見つかりません。"}
        </ResponseMessage>
        <Link to="/admin">ユーザー一覧へ戻る</Link>
      </Stack>
    );
  }

  const s = user.stats;
  return (
    <Stack gap={1.5}>
      <Link to="/admin">← ユーザー一覧へ戻る</Link>
      {notice && (
        <ResponseMessage status="success" role="status">
          {notice}
        </ResponseMessage>
      )}

      <section className="profile-card" aria-labelledby="user-profile">
        <div className="profile-card__head">
          <Avatar url={user.avatar_url} name={user.username} size={64} />
          <div>
            <h2 id="user-profile" className="admin-h2">
              {decodeEscaped(user.username)}
            </h2>
            <span className={`status-chip status-chip--${user.status}`}>{USER_STATUS_LABEL[user.status]}</span>{" "}
            {user.role && <span className="status-chip">{ADMIN_ROLE_LABEL[user.role]}</span>}
          </div>
        </div>
        <dl className="profile-card__list">
          <dt>ユーザーID</dt>
          <dd>{user.id}</dd>
          <dt>名前</dt>
          <dd>
            {decodeEscaped(user.name)}({decodeEscaped(user.furigana)})
          </dd>
          <dt>メールアドレス</dt>
          <dd>{user.email}</dd>
          <dt>年齢</dt>
          <dd>{user.age}歳</dd>
          <dt>住所</dt>
          <dd>{decodeEscaped(user.address)}</dd>
          <dt>登録日時</dt>
          <dd>{when(user.created_at)}</dd>
          <dt>最終ログイン</dt>
          <dd>{when(user.last_login_at)}</dd>
          <dt>最終アクティブ</dt>
          <dd>{when(user.last_active_at)}</dd>
        </dl>
      </section>

      <section className="profile-card" aria-labelledby="user-stats">
        <h3 id="user-stats" className="admin-h3">
          利用状況
        </h3>
        <dl className="profile-card__list">
          <dt>出品</dt>
          <dd>
            {s.listings}件(出品中 {s.on_sale}件・売却済み {s.sold}件)
          </dd>
          <dt>購入</dt>
          <dd>{s.purchases}件</dd>
          <dt>メッセージ</dt>
          <dd>
            送信 {s.messages_sent}件・受信 {s.messages_received}件
          </dd>
          <dt>いいね</dt>
          <dd>{s.likes}件</dd>
        </dl>
      </section>

      {canEdit && (
        <section className="profile-card" aria-labelledby="user-change">
          <h3 id="user-change" className="admin-h3">
            アカウントの変更
          </h3>
          {!editing ? (
            <Stack gap={1}>
              <Text size="S" color="TEXT_GREY">
                利用の停止・解除、退会処理、パスワード再設定のメール送信ができます。「保存」を押すまで、変更は反映されません。
              </Text>
              <div>
                <Button size="S" onClick={startEdit}>
                  設定変更
                </Button>
              </div>
            </Stack>
          ) : (
            <Stack gap={1}>
              <ResponseMessage status="info" role="status">
                編集中です。「保存」を押すまで、変更は反映されません。
              </ResponseMessage>
              <FormControl label="利用ステータス" helpMessage="停止・退会にすると、そのユーザーはすぐに利用できなくなります。">
                <Select
                  name="status"
                  options={STATUS_OPTIONS}
                  value={status}
                  onChangeValue={(v) => setStatus(v as UserStatus)}
                />
              </FormControl>
              <label className="admin-check">
                <input type="checkbox" checked={sendReset} onChange={(e) => setSendReset(e.target.checked)} />{" "}
                パスワード再設定のメールを本人に送る(新しいパスワードは本人が設定します)
              </label>
              <FormControl label="変更の理由(必須・3〜200文字)" helpMessage="操作ログに記録されます。">
                <Input name="reason" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
              </FormControl>
              {saveError && (
                <ResponseMessage status="error" role="alert">
                  {saveError}
                </ResponseMessage>
              )}
              <Cluster gap={1}>
                <Button size="S" variant="primary" loading={saving} onClick={() => void save()}>
                  保存
                </Button>
                <Button size="S" disabled={saving} onClick={cancelEdit}>
                  キャンセル
                </Button>
              </Cluster>
            </Stack>
          )}
        </section>
      )}

      <section aria-labelledby="user-history">
        <h3 id="user-history" className="admin-h3">
          利用履歴
        </h3>
        <Text size="S" color="TEXT_GREY">
          操作・購入・売却・メッセージの履歴です。メッセージの本文は、管理運用者が理由を入力したときだけ表示できます。
        </Text>
        <ActivityList userId={user.id} canReveal={canEdit} />
      </section>
    </Stack>
  );
};

export default AdminUserDetailPage;
