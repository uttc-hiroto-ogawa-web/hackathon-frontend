import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Button from "./Button";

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
        <Link to="/" variant="primary" className="header-logo">
          フリマアプリ
        </Link>

        <nav className="header-nav">
          <Button href="/products" variant="secondary" className="header-link">
            商品一覧
          </Button>

          {user ? (
            <>
              <Button to="/sell">出品する</Button>
              <Button to="/messages">メッセージ</Button>
            </>
          ) : null}
        </nav>

        <div className="header-actions">
          {user ? (
            <div className="header-user-menu">
              <Button
                type="button"
                className="header-user-button"
                onClick={() => setIsMenuOpen((prev) => !prev)}
              >
                {user.displayName ?? "マイページ"}
              </Button>

              {isMenuOpen && (
                <div className="header-dropdown">
                  <Button to="/mypage" onClick={() => setIsMenuOpen(false)}>
                    マイページ
                  </Button>
                  <Button type="button" onClick={handleLogout}>
                    ログアウト
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="header-auth-links">
              <Button to="/login">ログイン</Button>
              <Button to="/signup">新規登録</Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
