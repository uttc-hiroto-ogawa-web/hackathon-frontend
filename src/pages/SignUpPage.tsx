import { FC } from "react";
import { Navigate } from "react-router-dom";
import { Stack } from "smarthr-ui";
import { useAuth } from "../hooks/useAuth";
import { LinkAccountForm } from "../components/auth/LinkAccountForm";
import { SignUpForm } from "../components/auth/SignUpForm";
import { RestoreAccountPrompt } from "../components/auth/RestoreAccountPrompt";
import { ProfileRegistrationForm } from "../components/auth/ProfileRegistrationForm";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { t } from "../i18n/t";

export const SignUpPage: FC = () => {
  const { currentUser, needsRegistration, isLoading, pendingLink, pendingRestore } = useAuth();

  if (isLoading) return <Loading fullScreen />;
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <Stack gap={1.5} className="narrow-page">
      <ScreenTitle>{t("新規登録")}</ScreenTitle>
      {pendingRestore ? (
        <RestoreAccountPrompt />
      ) : pendingLink ? (
        <LinkAccountForm />
      ) : needsRegistration ? (
        <ProfileRegistrationForm />
      ) : (
        <SignUpForm />
      )}
    </Stack>
  );
};

export default SignUpPage;
