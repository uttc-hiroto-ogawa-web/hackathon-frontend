// ローカル開発(npm start)専用。CRAの開発サーバーが自動で読み込む。
// signInWithRedirect を、Vercel本番と同じ「自分のドメイン経由」の構成で試すため、
// /__/auth/ を Firebase の認証ヘルパー(firebaseapp.com)へ中継する。(/__/firebase/init.json は scripts/generate-firebase-init.js が生成する)
//
// 使うとき: .env に
//   REACT_APP_AUTH_DOMAIN=localhost:3000
//   REACT_APP_FIREBASE_AUTH_PROXY_TARGET=https://<project>.firebaseapp.com
// を設定し、Google Cloud コンソールのOAuthクライアントの「承認済みのリダイレクトURI」に
//   http://localhost:3000/__/auth/handler
// を追加する。
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  const target = process.env.REACT_APP_FIREBASE_AUTH_PROXY_TARGET;
  if (!target) {
    return;
  }
  app.use(
    "/__/auth",
    createProxyMiddleware({ target, changeOrigin: true, secure: true }),
  );
};
