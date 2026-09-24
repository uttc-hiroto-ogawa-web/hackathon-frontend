import { FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Center, Heading, Stack, Text } from 'smarthr-ui';
import { SignUpForm } from '../components/auth/SignUpForm';

export const SignUpPage: FC = () => {
  const navigate = useNavigate();

  return (
    <Center className="auth-page">
      <Stack gap={1.5} className="auth-page__panel">
        <Heading className="screenTitle">新規登録</Heading>
        <SignUpForm onSuccess={() => navigate('/')} />
        <Text size="S">
          すでにアカウントをお持ちの方は
          <Link to="/login">こちらからログイン</Link>
        </Text>
      </Stack>
    </Center>
  );
};

export default SignUpPage;
