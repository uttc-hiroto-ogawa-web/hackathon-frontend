import { FC } from "react";
import { Navigate } from "react-router-dom";
import { Stack } from "smarthr-ui";
import { useAuth } from "../hooks/useAuth";
import { LoginForm } from "../components/auth/LoginForm";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";

export const LoginPage: FC = () => {
  const { currentUser, needsRegistration, isLoading } = useAuth();

  if (isLoading) return <Loading fullScreen />;
  if (currentUser) return <Navigate to="/" replace />;
  // Google/Appleで初めてサインインした場合は登録画面へ
  if (needsRegistration) return <Navigate to="/signup" replace />;

  return (
    <Stack gap={1.5} className="narrow-page">
      <ScreenTitle>ログイン</ScreenTitle>
      <LoginForm />
    </Stack>
  );
};

export default LoginPage;
