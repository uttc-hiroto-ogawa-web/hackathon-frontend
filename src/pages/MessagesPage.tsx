import { FC, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Cluster, Heading } from 'smarthr-ui';
import { MessageList } from '../components/message/MessageList';
import { ChatRoom } from '../components/message/ChatRoom';
import { Loading } from '../components/common/Loading';
import { useMessages } from '../hooks/useMessages';

export const MessagesPage: FC = () => {
  const { roomId } = useParams<{ roomId?: string }>();
  const { isLoading, selectRoom } = useMessages();

  // URLパラメータのroomIdをグローバルなactiveRoomIdAtomに反映する
  useEffect(() => {
    if (roomId) {
      selectRoom(roomId);
    }
  }, [roomId, selectRoom]);

  if (isLoading) {
    return <Loading text="メッセージを読み込んでいます..." />;
  }

  return (
    <Cluster gap={1.5} className="messages-page">
      <div className="messages-page__list">
        <Heading type="blockTitle">メッセージ</Heading>
        <MessageList />
      </div>
      <div className="messages-page__room">
        <ChatRoom />
      </div>
    </Cluster>
  );
};

export default MessagesPage;
