import { FC } from "react";
import { Link } from "react-router-dom";
import { ResponseMessage, Text } from "smarthr-ui";
import { useAtomValue } from "jotai";
import { useMessages } from "../../hooks/useMessages";
import { messageRoomsErrorAtom } from "../../store/messageAtoms";
import { decodeEscaped, formatDateTime } from "../../utils/format";
import { Avatar } from "../common/Avatar";
import { t, tm, userString } from "../../i18n/t";
import { UserText } from "../../i18n/react";

/** 会話相手ごとのDM一覧 */
export const MessageList: FC = () => {
  const { rooms, activePartnerId } = useMessages();
  const loadError = useAtomValue(messageRoomsErrorAtom);

  if (loadError && rooms.length === 0) {
    return <ResponseMessage status="error" role="alert">{tm(loadError)}</ResponseMessage>;
  }
  if (rooms.length === 0) {
    return <Text color="TEXT_GREY">{t("まだメッセージはありません。")}</Text>;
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
              <Avatar url={room.partner_avatar_url} name={room.partner_name} size={32} />{" "}
              {decodeEscaped(room.partner_name)}
              {room.partner_deleted && <span className="room-list__product">{t("（退会済み）")}</span>}
              {room.unread_count > 0 && <span className="room-list__badge">{room.unread_count}</span>}
            </span>
            {room.product_title && (
              <span className="room-list__product">{t("商品: {p0}", userString(decodeEscaped(room.product_title)))}</span>
            )}
            <span className="room-list__last"><UserText text={decodeEscaped(room.last_message)} /></span>
            <span className="room-list__time">{formatDateTime(room.last_message_at)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default MessageList;
