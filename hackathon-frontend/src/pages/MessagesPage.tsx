import { FC } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Cluster, Heading, Text } from 'smarthr-ui';
import { MessageList } from '../components/message/MessageList';
import { ChatRoom } from '../components/message/ChatRoom';
import { Loading } from '../components/common/Loading';
import { useMessages } from '../hooks/useMessages';

export const MessagesPage: FC = () => {
  const { roomId } = useParams<{ roomId?: string }>();
  const navigate = useNavigate();
  const { rooms, messages, isLoading, isSending, sendMessage } =
    useMessages(roomId);

  if (isLoading) {
    return <Loading text="メッセージを読み込んでいます..." />;
  }

  const selectedRoom = rooms.find((room) => room.id === roomId);

  return (
    <Cluster gap={1.5} className="messages-page">
      <div className="messages-page__list">
        <Heading type="blockTitle">メッセージ</Heading>
        <MessageList
          rooms={rooms}
          selectedRoomId={roomId}
          onSelectRoom={(id) => navigate(`/messages/${id}`)}
        />
      </div>
      <div className="messages-page__room">
        {selectedRoom ? (
          <ChatRoom
            roomTitle={`${selectedRoom.partnerName}さんとのトーク（${selectedRoom.productTitle}）`}
            messages={messages}
            onSendMessage={(body) => sendMessage(body)}
            isSending={isSending}
          />
        ) : (
          <Text color="TEXT_GREY">トークルームを選択してください。</Text>
        )}
      </div>
    </Cluster>
  );
};

export default MessagesPage;
