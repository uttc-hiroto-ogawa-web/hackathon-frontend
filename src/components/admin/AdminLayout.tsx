import { FC, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAtomValue } from "jotai";
import { adminLogout, fetchAdminMe, type AdminMe } from "../../api/adminApi";
import {
  CODE_REAUTH_REQUIRED,
  ReauthCancelledError,
  getApiErrorCode,
  getApiErrorMessage,
  setAdminMfaHandler,
} from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import { maintenanceAtom } from "../../store/systemAtoms";
import { ADMIN_ROLE_LABEL, type AdminRole } from "../../types/admin";
import { LoginForm } from "../auth/LoginForm";
import { Loading } from "../common/Loading";
import { ScreenTitle } from "../common/ScreenTitle";
import { MfaForm } from "./MfaForm";
import { ReauthDialog } from "./ReauthDialog";

type AdminContextValue = {
  role: AdminRole;
  canEdit: boolean;
  /**
   * 重要な操作(アカウントの変更・権限の変更・メッセージ本文の表示・お知らせの送信など)を実行する。
   * 操作の直前に、毎回、パスワードの再入力(再ログイン)を求める。再ログインできたら操作を実行する。
   * キャンセルしたら、操作は実行せずに ReauthCancelledError で失敗する。
   * (サーバーも、1回の再ログインで通す重要な操作を1つだけにしているので、画面側の迂回はできない)
   */
  runSensitive: <T,>(action: () => Promise<T>) => Promise<T>;
};
const AdminContext = createContext<AdminContextValue>({
  role: "viewer",
  canEdit: false,
  runSensitive: (action) => action(),
});

/** 管理画面の中で、ログイン中の管理者の権限を参照する。管理閲覧者は canEdit=false(変更の操作を出さない) */
export const useAdmin = (): AdminContextValue => useContext(AdminContext);

/**
 * 管理画面の入口。管理画面は、ここでログインが必要(一般の画面はメンテナンス中でも、管理画面だけは使える)。
 * 権限はサーバーが毎回確認する。ここでの表示の切り替えは、見た目だけのもの。
 */
export const AdminLayout: FC = () => {
  const { currentUser, isLoading, reauthenticate } = useAuth();
  const maintenance = useAtomValue(maintenanceAtom);
  const [me, setMe] = useState<AdminMe | null>(null);
  const [reauthAsk, setReauthAsk] = useState<{ resolve: (ok: boolean) => void } | null>(null);
  const reauthAskRef = useRef(reauthAsk);
  reauthAskRef.current = reauthAsk;
  const [state, setState] = useState<"loading" | "ok" | "forbidden" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const userId = currentUser?.id;

  const loadMe = useCallback(() => {
    return fetchAdminMe()
      .then((m) => {
        setMe(m);
        setState("ok");
      })
      .catch((e) => {
        if (getApiErrorCode(e) === "ADMIN_ONLY") {
          setState("forbidden");
        } else {
          setError(getApiErrorMessage(e, "管理者権限を確認できませんでした。"));
          setState("error");
        }
      });
  }, []);

  useEffect(() => {
    if (userId === undefined) return;
    setState("loading");
    void loadMe();
  }, [userId, loadMe]);

  // 操作の途中でメール認証が失効した(無操作・権限の変更など)ときは、認証の画面へ戻す
  useEffect(() => {
    setAdminMfaHandler(() => {
      setMe((prev) => (prev ? { ...prev, mfa_verified: false } : prev));
    });
    return () => setAdminMfaHandler(null);
  }, []);

  // 重要な操作は、1つずつ順番に行う(再入力のダイアログが同時に複数開かないように)
  const sensitiveQueue = useRef<Promise<unknown>>(Promise.resolve());

  const runSensitive = useCallback(<T,>(action: () => Promise<T>): Promise<T> => {
    const run = async (): Promise<T> => {
      for (let attempt = 0; ; attempt++) {
        const ok = await new Promise<boolean>((resolve) => setReauthAsk({ resolve }));
        if (!ok) throw new ReauthCancelledError();
        try {
          return await action();
        } catch (e) {
          // 再ログインが通らなかった(時間切れなど)ときだけ、もう1回だけ再入力を求める
          if (getApiErrorCode(e) !== CODE_REAUTH_REQUIRED || attempt >= 1) throw e;
        }
      }
    };
    const result = sensitiveQueue.current.then(run, run);
    sensitiveQueue.current = result.catch(() => undefined);
    return result;
  }, []);

  const closeReauth = (ok: boolean) => {
    reauthAskRef.current?.resolve(ok);
    setReauthAsk(null);
  };

  const logoutAdmin = async () => {
    try {
      await adminLogout();
    } catch {
      // 失敗しても、この端末のセッションは消えている
    }
    setMe((prev) => (prev ? { ...prev, mfa_verified: false } : prev));
  };

  if (isLoading) return <Loading fullScreen />;

  if (!currentUser) {
    return (
      <Stack gap={1.5} className="narrow-page">
        <ScreenTitle>管理画面ログイン</ScreenTitle>
        <Text>管理者のアカウントでログインしてください。</Text>
        <LoginForm />
      </Stack>
    );
  }
  if (state === "loading") return <Loading />;
  if (state === "forbidden") {
    return (
      <Stack gap={1} className="narrow-page">
        <ScreenTitle>管理画面</ScreenTitle>
        <ResponseMessage status="error" role="alert">
          このアカウントには、管理画面を使う権限がありません。
        </ResponseMessage>
      </Stack>
    );
  }
  if (state === "error" || !me) {
    return (
      <ResponseMessage status="error" role="alert">
        {error ?? "管理者権限を確認できませんでした。"}
      </ResponseMessage>
    );
  }

  if (!me.mfa_verified) {
    return (
      <MfaForm
        maskedEmail={me.masked_email}
        onVerified={() => {
          void loadMe();
        }}
      />
    );
  }

  const role = me.role;
  return (
    <AdminContext.Provider value={{ role, canEdit: role === "operator", runSensitive }}>
      <div className="admin-layout">
        <Stack gap={1}>
          <ScreenTitle>管理画面</ScreenTitle>
          <Cluster gap={1} align="center">
            <Text size="S" color="TEXT_GREY">
              ログイン中: {currentUser.username}({ADMIN_ROLE_LABEL[role]}
              {role === "viewer" ? "・閲覧のみ" : ""})
            </Text>
            <Button size="S" onClick={() => void logoutAdmin()}>
              管理画面からログアウト
            </Button>
          </Cluster>
          {maintenance && (
            <ResponseMessage status="warning" role="status">
              現在、メンテナンスモードです。一般の利用者はサイトを使えません。
            </ResponseMessage>
          )}
          <nav className="admin-nav" aria-label="管理画面のメニュー">
            <NavLink to="/admin" end>
              ユーザー
            </NavLink>
            <NavLink to="/admin/logs">操作ログ</NavLink>
            <NavLink to="/admin/notices">お知らせ</NavLink>
            <NavLink to="/admin/roles">管理者の権限</NavLink>
            <NavLink to="/admin/translation">翻訳設定</NavLink>
            <NavLink to="/admin/maintenance">メンテナンス</NavLink>
          </nav>
          <Outlet />
        </Stack>
      </div>
      {reauthAsk && (
        <ReauthDialog
          onCancel={() => closeReauth(false)}
          onSubmit={async (password) => {
            await reauthenticate(password);
            closeReauth(true);
          }}
        />
      )}
    </AdminContext.Provider>
  );
};

export default AdminLayout;
