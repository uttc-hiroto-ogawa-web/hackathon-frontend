import Button from "./Button";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-inner">
        <nav className="footer-nav">
          <Button href="/terms" variant="secondary" className="footer-link">
            利用規約
          </Button>
          <Button href="/privacy" variant="secondary" className="footer-link">
            プライバシーポリシー
          </Button>
          <Button href="/contact" variant="secondary" className="footer-link">
            お問い合わせ
          </Button>
        </nav>

        <p className="footer-copyright">© {year} フリマアプリ</p>
      </div>
    </footer>
  );
};

export default Footer;
