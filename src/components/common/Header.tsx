import { FC } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Cluster } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useNotifications } from "../../hooks/useNotifications";
import { LanguageSelect } from "../../i18n/react";
import { t } from "../../i18n/t";
import { isAdminUser } from "../../utils/role";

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
            alt={t("次世代フリマ")}
            width={96}
          />
        </Link>
        <Cluster gap={1} align="center">
          {/* 使用言語(右上のプルダウン。既定は日本語) */}
          <LanguageSelect />
          <Button variant="text" onClick={() => navigate("/products")}>{t("商品一覧")}</Button>
          <Button variant="text" onClick={() => navigate("/rankings")}>{t("ランキング")}</Button>
          {currentUser ? (
            <>
              {/* 管理者(管理運用者・管理閲覧者)は出品できない */}
              {!isAdminUser(currentUser) && (
                <Button variant="text" onClick={() => navigate("/sell")}>{t("出品する")}</Button>
              )}
              <Button variant="text" onClick={() => navigate("/messages")}>{t("メッセージ")}{unreadTotal > 0 && (
                  <span
                    className="header-badge"
                    role="status"
                    aria-label={t("未読のメッセージ・お知らせが{p0}件あります", unreadTotal)}
                  >
                    {unreadTotal > 99 ? "99+" : unreadTotal}
                  </span>
                )}
              </Button>
              {currentUser.admin_role && (
                <Button variant="text" onClick={() => navigate("/admin")}>{t("管理画面")}</Button>
              )}
              <Button variant="text" onClick={() => navigate("/mypage")}>{t("マイページ")}{notifications.new_sales > 0 && (
                  <span
                    className="header-badge"
                    role="status"
                    aria-label={t("新しく売れた商品が{p0}件あります", notifications.new_sales)}
                  >
                    {notifications.new_sales > 99 ? "99+" : notifications.new_sales}
                  </span>
                )}
              </Button>
              <Button variant="secondary" onClick={handleLogout}>{t("ログアウト")}</Button>
            </>
          ) : firebaseUser ? (
            // Firebaseにはサインイン済みだが、新規登録が未完了の状態
            <Button variant="secondary" onClick={handleLogout}>{t("ログアウト")}</Button>
          ) : (
            <>
              <Button variant="text" onClick={() => navigate("/login")}>{t("ログイン")}</Button>
              <Button variant="primary" onClick={() => navigate("/signup")}>{t("新規登録")}</Button>
            </>
          )}
        </Cluster>
      </Cluster>
    </header>
  );
};

export default Header;
