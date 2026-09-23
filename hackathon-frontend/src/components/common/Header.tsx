import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          フリマアプリ
        </Link>

        <nav className="header-nav">
          <Link to="/products">商品一覧</Link>

          {user ? (
            <>
              <Link to="/sell">出品する</Link>
              <Link to="/messages">メッセージ</Link>
            </>
          ) : null}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="header-user-menu">
              <button
                type="button"
                className="header-user-button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                {user.displayName ?? "マイページ"}
              </button>

              {isMenuOpen && (
                <div className="header-dropdown">
                  <Link to="/mypage" onClick={() => setIsMenuOpen(false)}>
                    マイページ
                  </Link>
                  <button type="button" onClick={handleLogout}>
                    ログアウト
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="header-auth-links">
              <Link to="/login">ログイン</Link>
              <Link to="/signup">新規登録</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
