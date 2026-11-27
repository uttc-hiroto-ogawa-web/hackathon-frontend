import { FC } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button, Cluster } from "smarthr-ui";
import { useMessageSync } from "../hooks/useMessages";
import { useNotifications } from "../hooks/useNotifications";
import { ChatRoom } from "../components/message/ChatRoom";
import { MessageList } from "../components/message/MessageList";
import { NoticeList } from "../components/message/NoticeList";
import { ScreenTitle } from "../components/common/ScreenTitle";

export const MessagesPage: FC = () => {
  const { partnerId } = useParams<{ partnerId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { notifications } = useNotifications();
  const id = Number(partnerId);
  // 取得(ポーリング)はこのページで1回だけ行う
  useMessageSync(Number.isInteger(id) && id > 0 ? id : undefined);

  // 「運営からのお知らせ」は、メッセージと同じ画面のタブとして表示する
  const showNotices = searchParams.get("tab") === "notices";
  const unreadNotices = notifications.unread_notices ?? 0;

  return (
    <div>
      <ScreenTitle>メッセージ</ScreenTitle>
      <Cluster gap={1} className="messages-tabs" role="tablist" aria-label="メッセージの種類">
        <Button
          size="S"
          role="tab"
          aria-selected={!showNotices}
          variant={showNotices ? "secondary" : "primary"}
          onClick={() => setSearchParams({})}
        >
          メッセージ
        </Button>
        <Button
          size="S"
          role="tab"
          aria-selected={showNotices}
          variant={showNotices ? "primary" : "secondary"}
          onClick={() => setSearchParams({ tab: "notices" })}
        >
          運営からのお知らせ
          {unreadNotices > 0 && (
            <span className="header-badge" role="status" aria-label={`未読のお知らせが${unreadNotices}件あります`}>
              {unreadNotices > 99 ? "99+" : unreadNotices}
            </span>
          )}
        </Button>
      </Cluster>
      {showNotices ? (
        <NoticeList />
      ) : (
        <div className="messages-layout">
          <aside className="messages-layout__list">
            <MessageList />
          </aside>
          <section className="messages-layout__room">
            <ChatRoom />
          </section>
        </div>
      )}
    </div>
  );
};

export default MessagesPage;
