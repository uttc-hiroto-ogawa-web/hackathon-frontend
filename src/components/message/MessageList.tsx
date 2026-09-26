import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Base, Cluster, Stack, Text } from 'smarthr-ui';
import { useMessages } from '../../hooks/useMessages';
import { formatDateTime } from '../../utils/format';

export const MessageList: FC = () => {
  const { rooms, activeRoomId, selectRoom } = useMessages();
  const navigate = useNavigate();

  if (rooms.length === 0) {
    return <Text color="TEXT_GREY">まだメッセージのやり取りがありません。</Text>;
  }

  const handleSelect = (roomId: string) => {
    selectRoom(roomId);
    navigate(`/messages/${roomId}`);
  };

  return (
    <Stack gap={0.5} className="message-list">
      {rooms.map((room) => (
        <Base
          key={room.id}
          padding={1}
          className={`message-list__item${
            room.id === activeRoomId ? ' is-selected' : ''
          }`}
          onClick={() => handleSelect(room.id)}
        >
          <Cluster justify="space-between" align="center">
            <Stack gap={0.25}>
              <Text weight="bold">{room.partnerName}</Text>
              <Text size="S" color="TEXT_GREY">
                {room.productTitle}
              </Text>
              <Text size="S" className="message-list__preview">
                {room.lastMessage}
              </Text>
            </Stack>
            <Stack gap={0.25} align="flex-end">
              <Text size="XS" color="TEXT_GREY">
                {formatDateTime(room.updatedAt)}
              </Text>
              {room.unreadCount > 0 && (
                <span className="message-list__badge">{room.unreadCount}</span>
              )}
            </Stack>
          </Cluster>
        </Base>
      ))}
    </Stack>
  );
};

export default MessageList;
