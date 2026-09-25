import { FC, useEffect, useRef } from 'react';
import { Heading, Stack, Text } from 'smarthr-ui';
import { MessageForm } from './MessageForm';
import { useMessages } from '../../hooks/useMessages';
import { useAuth } from '../../hooks/useAuth';
import { formatDateTime } from '../../utils/format';

export const ChatRoom: FC = () => {
  const { activeRoom, messages } = useMessages();
  const { currentUser } = useAuth();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!activeRoom) {
    return <Text color="TEXT_GREY">トークルームを選択してください。</Text>;
  }

  return (
    <Stack gap={1} className="chat-room">
      <Heading type="blockTitle">
        {activeRoom.partnerName}さんとのトーク（{activeRoom.productTitle}）
      </Heading>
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
      <MessageForm />
    </Stack>
  );
};

export default ChatRoom;
