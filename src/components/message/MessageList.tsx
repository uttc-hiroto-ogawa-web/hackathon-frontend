import { FC } from "react";
import { Link } from "react-router-dom";
import { Text } from "smarthr-ui";
import { useMessages } from "../../hooks/useMessages";
import { decodeEscaped, formatDateTime } from "../../utils/format";

/** 会話相手ごとのDM一覧 */
export const MessageList: FC = () => {
  const { rooms, activePartnerId } = useMessages();

  if (rooms.length === 0) {
    return <Text color="TEXT_GREY">まだメッセージはありません。</Text>;
  }

  return (
    <ul className="room-list">
      {rooms.map((room) => (
        <li key={room.partner_id}>
          <Link
            to={`/messages/${room.partner_id}`}
            className={
              room.partner_id === activePartnerId ? "room-list__item is-active" : "room-list__item"
            }
          >
            <span className="room-list__name">
              {decodeEscaped(room.partner_name)}
              {room.unread_count > 0 && <span className="room-list__badge">{room.unread_count}</span>}
            </span>
            <span className="room-list__last">{decodeEscaped(room.last_message)}</span>
            <span className="room-list__time">{formatDateTime(room.last_message_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default MessageList;
