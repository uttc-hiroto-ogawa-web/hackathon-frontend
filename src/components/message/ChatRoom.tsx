import { FC, useEffect, useRef } from "react";
import { Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useMessages } from "../../hooks/useMessages";
import { decodeEscaped, formatDateTime } from "../../utils/format";
import { Loading } from "../common/Loading";
import { MessageForm } from "./MessageForm";

export const ChatRoom: FC = () => {
  const { currentUser } = useAuth();
  const { activePartnerId, activePartnerName, messages, isLoading } = useMessages();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length]);

  if (!activePartnerId) {
    return <Text color="TEXT_GREY">左の一覧から会話を選択してください。</Text>;
  }

  return (
    <Stack gap={1}>
      <h2 className="section-title">{decodeEscaped(activePartnerName)} さんとのメッセージ</h2>
      <div className="chat-log" aria-live="polite">
        {isLoading && messages.length === 0 && <Loading />}
        {!isLoading && messages.length === 0 && (
          <Text color="TEXT_GREY">メッセージを送ってみましょう。</Text>
        )}
        {messages.map((message) => {
          const mine = message.sender_id === currentUser?.id;
          return (
            <div key={message.id} className={mine ? "chat-bubble chat-bubble--mine" : "chat-bubble"}>
              <p className="chat-bubble__text">{decodeEscaped(message.content)}</p>
              <span className="chat-bubble__time">{formatDateTime(message.created_at)}</span>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <MessageForm />
    </Stack>
  );
};

export default ChatRoom;
