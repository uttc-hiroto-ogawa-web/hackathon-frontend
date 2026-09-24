import { FC, useEffect, useRef } from 'react';
import { Heading, Stack, Text } from 'smarthr-ui';
import type { Message } from '../../types/message';
import { MessageForm } from './MessageForm';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime } from '../../utils/format';

type ChatRoomProps = {
  roomTitle: string;
  messages: Message[];
  onSendMessage: (body: string) => Promise<void>;
  isSending: boolean;
};

export const ChatRoom: FC<ChatRoomProps> = ({
  roomTitle,
  messages,
  onSendMessage,
  isSending,
}) => {
  const { currentUser } = useAuth();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <Stack gap={1} className="chat-room">
      <Heading type="blockTitle">{roomTitle}</Heading>
      <div className="chat-room__messages">
        <Stack gap={0.75}>
          {messages.map((message) => {
            const isOwn = message.senderId === currentUser?.id;
            return (
              <div
                key={message.id}
                className={`chat-room__bubble${isOwn ? ' is-own' : ''}`}
              >
                {/* XSS対策: テキストはReactの標準エスケープに任せ、dangerouslySetInnerHTMLは使用しない */}
                <Text>{message.body}</Text>
                <Text size="XS" color="TEXT_GREY">
                  {formatDateTime(message.createdAt)}
                </Text>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </Stack>
      </div>
      <MessageForm onSend={onSendMessage} isSending={isSending} />
    </Stack>
  );
};

export default ChatRoom;
