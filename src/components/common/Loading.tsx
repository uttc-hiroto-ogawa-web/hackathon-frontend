import { FC } from 'react';
import { Center, Loader, Text, Stack } from 'smarthr-ui';

type LoadingProps = {
  text?: string;
  fullScreen?: boolean;
};

export const Loading: FC<LoadingProps> = ({
  text = '読み込み中です...',
  fullScreen = false,
}) => {
  return (
    <Center className={fullScreen ? 'app-loading--fullscreen' : 'app-loading'}>
      <Stack gap={0.5} align="center">
        <Loader type="primary" size="M" />
        <Text size="S" color="TEXT_GREY">
          {text}
        </Text>
      </Stack>
    </Center>
  );
};

export default Loading;
