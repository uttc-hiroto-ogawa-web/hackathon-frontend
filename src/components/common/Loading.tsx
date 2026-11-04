import { FC } from "react";
import { Center, Loader, Stack, Text } from "smarthr-ui";

type LoadingProps = {
  text?: string;
  fullScreen?: boolean;
};

export const Loading: FC<LoadingProps> = ({
  text = "読み込み中です...",
  fullScreen = false,
}) => {
  return (
    <Center minHeight={fullScreen ? "60vh" : "10rem"} verticalCentering>
      <Stack gap={0.5} align="center">
        <Loader type="primary" size="M" alt={text} />
        <Text size="S" color="TEXT_GREY">
          {text}
        </Text>
      </Stack>
    </Center>
  );
};

export default Loading;
