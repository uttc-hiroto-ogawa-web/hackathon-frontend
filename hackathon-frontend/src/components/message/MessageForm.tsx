import { FC, SubmitEvent, useState } from 'react';
import { Button, Cluster, Textarea } from 'smarthr-ui';

type MessageFormProps = {
  onSend: (body: string) => Promise<void>;
  isSending: boolean;
};

export const MessageForm: FC<MessageFormProps> = ({ onSend, isSending }) => {
  const [body, setBody] = useState('');

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = body.trim();
    if (trimmed.length === 0) {
      return;
    }
    await onSend(trimmed);
    setBody('');
  };

  return (
    <form onSubmit={handleSubmit} className="message-form">
      <Cluster gap={1} align="flex-end">
        <Textarea
          name="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          width="100%"
          placeholder="メッセージを入力してください"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              e.currentTarget.form?.requestSubmit();
            }
          }}
        />
        <Button type="submit" variant="primary" disabled={isSending}>
          送信
        </Button>
      </Cluster>
    </form>
  );
};

export default MessageForm;
