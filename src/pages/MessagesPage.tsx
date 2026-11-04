import { FC } from "react";
import { useParams } from "react-router-dom";
import { useMessageSync } from "../hooks/useMessages";
import { ChatRoom } from "../components/message/ChatRoom";
import { MessageList } from "../components/message/MessageList";
import { ScreenTitle } from "../components/common/ScreenTitle";

export const MessagesPage: FC = () => {
  const { partnerId } = useParams<{ partnerId: string }>();
  const id = Number(partnerId);
  // 取得(ポーリング)はこのページで1回だけ行う
  useMessageSync(Number.isInteger(id) && id > 0 ? id : undefined);

  return (
    <div>
      <ScreenTitle>メッセージ</ScreenTitle>
      <div className="messages-layout">
        <aside className="messages-layout__list">
          <MessageList />
        </aside>
        <section className="messages-layout__room">
          <ChatRoom />
        </section>
      </div>
    </div>
  );
};

export default MessagesPage;
