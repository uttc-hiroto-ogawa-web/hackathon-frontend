import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { Auth, browserLocalPersistence, getAuth, setPersistence } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_API_KEY,
  // 本番では Vercel のドメイン(/__/auth/ をfirebaseapp.comへリライトしている)を指定する。
  authDomain: process.env.REACT_APP_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_PROJECT_ID,
  storageBucket: process.env.REACT_APP_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_APP_ID,
  measurementId: process.env.REACT_APP_MEASUREMENT_ID,
};

const firebaseApp = initializeApp(firebaseConfig);

export const firebaseAuth: Auth = getAuth(firebaseApp);

// ブラウザを閉じてもログイン状態を保持する(無操作ログアウトはAuthContext側のタイマーで行う)
setPersistence(firebaseAuth, browserLocalPersistence).catch((error) => {
  console.warn("Firebase persistence の設定に失敗しました", error);
});

// Analyticsは広告ブロッカー等で使えない環境があり、getAnalytics()を直接呼ぶと例外で
// アプリ全体が起動しなくなる(=ログインが不安定に見える)ため、対応確認のうえ非同期で初期化する。
if (process.env.REACT_APP_MEASUREMENT_ID) {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => undefined);
}
