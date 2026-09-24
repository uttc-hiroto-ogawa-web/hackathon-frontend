import { FC } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Center, Heading, Stack, Text } from 'smarthr-ui';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage: FC = () => {
  const navigate = useNavigate();

  return (
    <Center className="auth-page">
      <Stack gap={1.5} className="auth-page__panel">
        <Heading className="screenTitle">ログイン</Heading>
        <LoginForm onSuccess={() => navigate('/')} />
        <Text size="S">
          アカウントをお持ちでない方は
          <Link to="/signup">こちらから新規登録</Link>
        </Text>
      </Stack>
    </Center>
  );
};

export default LoginPage;
