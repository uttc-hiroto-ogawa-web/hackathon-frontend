import { FC } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Cluster } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useNotifications } from "../../hooks/useNotifications";

export const Header: FC = () => {
  const { currentUser, firebaseUser, logout } = useAuth();
  const navigate = useNavigate();
  const { notifications } = useNotifications();

  // 新着メッセージと、運営からのお知らせは、同じマークで知らせる
  const unreadTotal = notifications.unread_messages + (notifications.unread_notices ?? 0);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <Cluster justify="space-between" align="center" className="app-header__inner">
        <Link to="/" className="app-header__logo">
          <img
            src={`${process.env.PUBLIC_URL}/logo256.png`}
            alt="次世代フリマ"
            width={96}
          />
        </Link>
        <Cluster gap={1} align="center">
          <Button variant="text" onClick={() => navigate("/products")}>
            商品一覧
          </Button>
          <Button variant="text" onClick={() => navigate("/rankings")}>
            ランキング
          </Button>
          {currentUser ? (
            <>
              <Button variant="text" onClick={() => navigate("/sell")}>
                出品する
              </Button>
              <Button variant="text" onClick={() => navigate("/messages")}>
                メッセージ
                {unreadTotal > 0 && (
                  <span
                    className="header-badge"
                    role="status"
                    aria-label={`未読のメッセージ・お知らせが${unreadTotal}件あります`}
                  >
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                )}
              </Button>
              {currentUser.admin_role && (
                <Button variant="text" onClick={() => navigate("/admin")}>
                  管理画面
                </Button>
              )}
              <Button variant="text" onClick={() => navigate("/mypage")}>
                マイページ
                {notifications.new_sales > 0 && (
                  <span
                    className="header-badge"
                    role="status"
                    aria-label={`新しく売れた商品が${notifications.new_sales}件あります`}
                  >
                    {notifications.new_sales > 99 ? "99+" : notifications.new_sales}
                  </span>
                )}
              </Button>
              <Button variant="secondary" onClick={handleLogout}>
                ログアウト
              </Button>
            </>
          ) : firebaseUser ? (
            // Firebaseにはサインイン済みだが、新規登録が未完了の状態
            <Button variant="secondary" onClick={handleLogout}>
              ログアウト
            </Button>
          ) : (
            <>
              <Button variant="text" onClick={() => navigate("/login")}>
                ログイン
              </Button>
              <Button variant="primary" onClick={() => navigate("/signup")}>
                新規登録
              </Button>
            </>
          )}
        </Cluster>
      </Cluster>
    </header>
  );
};

export default Header;
