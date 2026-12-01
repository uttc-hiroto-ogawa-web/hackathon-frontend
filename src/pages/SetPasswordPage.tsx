import { FC } from "react";
import { Navigate } from "react-router-dom";
import { Stack } from "smarthr-ui";
import { useAuth } from "../hooks/useAuth";
import { SetPasswordForm } from "../components/auth/SetPasswordForm";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { t } from "../i18n/t";

export const SetPasswordPage: FC = () => {
  const { currentUser, needsPassword, isLoading } = useAuth();

  if (isLoading) return <Loading fullScreen />;
  if (!currentUser) return <Navigate to="/login" replace />;
  if (!needsPassword) return <Navigate to="/" replace />;

  return (
    <Stack gap={1.5} className="narrow-page">
      <ScreenTitle>{t("パスワードの設定")}</ScreenTitle>
      <SetPasswordForm />
    </Stack>
  );
};

export default SetPasswordPage;
