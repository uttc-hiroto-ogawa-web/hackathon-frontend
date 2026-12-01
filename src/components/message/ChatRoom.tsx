import { FC, useEffect, useRef } from "react";
import { Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useMessages } from "../../hooks/useMessages";
import { decodeEscaped, formatDateTime } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { Loading } from "../common/Loading";
import { MessageForm } from "./MessageForm";
import { t } from "../../i18n/t";
import { UserText } from "../../i18n/react";

export const ChatRoom: FC = () => {
  const { currentUser } = useAuth();
  const {
    activePartnerId,
    activePartnerName,
    activePartnerAvatarUrl,
    activePartnerDeleted,
    messages,
    isLoading,
  } = useMessages();
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length]);

  if (!activePartnerId) {
    return <Text color="TEXT_GREY">{t("左の一覧から会話を選択してください。")}</Text>;
  }

  return (
    <Stack gap={1}>
      <div className="chat-header">
        <Avatar url={activePartnerAvatarUrl} name={activePartnerName ?? "?"} size={40} />
        <h2 className="section-title">{t("{p0} さんとのメッセージ", decodeEscaped(activePartnerName ?? ""))}{activePartnerDeleted && t("（退会済み）")}
        </h2>
      </div>
      {activePartnerDeleted && (
        <Text size="S" color="TEXT_GREY">{t("このユーザーは退会済みのため、メッセージは送れません(これまでのやり取りは閲覧できます)。")}</Text>
      )}
      <div className="chat-log" aria-live="polite">
        {isLoading && messages.length === 0 && <Loading />}
        {!isLoading && messages.length === 0 && (
          <Text color="TEXT_GREY">{t("メッセージを送ってみましょう。")}</Text>
        )}
        {messages.map((message) => {
          const mine = message.sender_id === currentUser?.id;
          return (
            <div key={message.id} className={mine ? "chat-bubble chat-bubble--mine" : "chat-bubble"}>
              <p className="chat-bubble__text"><UserText text={decodeEscaped(message.content)} /></p>
              <span className="chat-bubble__time">{formatDateTime(message.created_at)}</span>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {!activePartnerDeleted && <MessageForm />}
    </Stack>
  );
};

export default ChatRoom;
