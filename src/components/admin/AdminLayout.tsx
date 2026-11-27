import { FC, createContext, useContext, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAtomValue } from "jotai";
import { fetchAdminMe } from "../../api/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "../../api/client";
import { useAuth } from "../../hooks/useAuth";
import { maintenanceAtom } from "../../store/systemAtoms";
import { ADMIN_ROLE_LABEL, type AdminRole } from "../../types/admin";
import { LoginForm } from "../auth/LoginForm";
import { Loading } from "../common/Loading";
import { ScreenTitle } from "../common/ScreenTitle";

type AdminContextValue = { role: AdminRole; canEdit: boolean };
const AdminContext = createContext<AdminContextValue>({ role: "viewer", canEdit: false });

/** 管理画面の中で、ログイン中の管理者の権限を参照する。管理閲覧者は canEdit=false(変更の操作を出さない) */
export const useAdmin = (): AdminContextValue => useContext(AdminContext);

/**
 * 管理画面の入口。管理画面は、ここでログインが必要(一般の画面はメンテナンス中でも、管理画面だけは使える)。
 * 権限はサーバーが毎回確認する。ここでの表示の切り替えは、見た目だけのもの。
 */
export const AdminLayout: FC = () => {
  const { currentUser, isLoading } = useAuth();
  const maintenance = useAtomValue(maintenanceAtom);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "forbidden" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const userId = currentUser?.id;

  useEffect(() => {
    if (userId === undefined) return;
    let mounted = true;
    setState("loading");
    fetchAdminMe()
      .then((me) => {
        if (!mounted) return;
        setRole(me.role);
        setState("ok");
      })
      .catch((e) => {
        if (!mounted) return;
        if (getApiErrorCode(e) === "ADMIN_ONLY") {
          setState("forbidden");
        } else {
          setError(getApiErrorMessage(e, "管理者権限を確認できませんでした。"));
          setState("error");
        }
      });
    return () => {
      mounted = false;
    };
  }, [userId]);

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
  if (state === "error" || !role) {
    return (
      <ResponseMessage status="error" role="alert">
        {error ?? "管理者権限を確認できませんでした。"}
      </ResponseMessage>
    );
  }

  return (
    <AdminContext.Provider value={{ role, canEdit: role === "operator" }}>
      <div className="admin-layout">
        <Stack gap={1}>
          <ScreenTitle>管理画面</ScreenTitle>
          <Text size="S" color="TEXT_GREY">
            ログイン中: {currentUser.username}({ADMIN_ROLE_LABEL[role]}
            {role === "viewer" ? "・閲覧のみ" : ""})
          </Text>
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
            <NavLink to="/admin/maintenance">メンテナンス</NavLink>
          </nav>
          <Outlet />
        </Stack>
      </div>
    </AdminContext.Provider>
  );
};

export default AdminLayout;
