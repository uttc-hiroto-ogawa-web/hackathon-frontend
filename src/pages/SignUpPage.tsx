import { FC } from "react";
import { Navigate } from "react-router-dom";
import { Stack } from "smarthr-ui";
import { useAuth } from "../hooks/useAuth";
import { SignUpForm } from "../components/auth/SignUpForm";
import { ProfileRegistrationForm } from "../components/auth/ProfileRegistrationForm";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";

export const SignUpPage: FC = () => {
  const { currentUser, needsRegistration, isLoading } = useAuth();

  if (isLoading) return <Loading fullScreen />;
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <Stack gap={1.5} className="narrow-page">
      <ScreenTitle>新規登録</ScreenTitle>
      {needsRegistration ? <ProfileRegistrationForm /> : <SignUpForm />}
    </Stack>
  );
};

export default SignUpPage;
