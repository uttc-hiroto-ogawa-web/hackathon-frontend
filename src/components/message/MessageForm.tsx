import { FC, FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button, ResponseMessage, Stack, Textarea } from "smarthr-ui";
import { useMessages } from "../../hooks/useMessages";
import { charLength } from "../../utils/validation";
import { t, tm } from "../../i18n/t";

const MAX_LENGTH = 1000;

/** メッセージ送信フォーム。商品詳細から来た場合は ?product=ID を会話に紐づける */
export const MessageForm: FC = () => {
  const { sendMessage, isSending, sendError } = useMessages();
  const [searchParams] = useSearchParams();
  const [content, setContent] = useState("");

  const productParam = Number(searchParams.get("product"));
  const productId = Number.isInteger(productParam) && productParam > 0 ? productParam : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = content.trim();
    if (text.length === 0 || charLength(text) > MAX_LENGTH) return;
    await sendMessage(text, productId);
    setContent("");
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={0.5}>
        {sendError && (
          <ResponseMessage status="error" role="alert">
            {tm(sendError)}
          </ResponseMessage>
        )}
        <Textarea
          name="content"
          width="100%"
          rows={3}
          maxLetters={MAX_LENGTH}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          aria-label={t("メッセージ")}
        />
        <Button type="submit" variant="primary" loading={isSending} disabled={content.trim().length === 0}>{t("送信")}</Button>
      </Stack>
    </form>
  );
};

export default MessageForm;
