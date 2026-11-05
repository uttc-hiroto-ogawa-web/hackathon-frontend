// /__/firebase/init.json を、環境変数(REACT_APP_*)から生成する。
//
// signInWithRedirect を自分のドメイン経由で動かすと、Firebaseの認証用ページ(/__/auth/iframe, /handler)が
// 同じドメインの /__/firebase/init.json からプロジェクト設定を読む。通常はFirebase Hostingが配信するが、
// Hostingを使わないため、ここで静的ファイルとして生成して Vercel から配信する。
// (Vercelは静的ファイルをrewriteより先に返すので、vercel.jsonに /__/firebase/ の転送は不要)
//
// start / build の直前に自動実行される(package.json の prestart / prebuild)。
const fs = require("fs");
const path = require("path");

// .env / .env.local を読む(既に設定済みの環境変数、=Vercelの設定が優先)
const loadEnvFile = (file) => {
  const full = path.join(__dirname, "..", file);
  if (!fs.existsSync(full)) return;
  for (const line of fs.readFileSync(full, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, "$2");
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
};
loadEnvFile(".env.local");
loadEnvFile(".env");

const env = process.env;
const config = {
  apiKey: env.REACT_APP_API_KEY,
  appId: env.REACT_APP_APP_ID,
  authDomain: env.REACT_APP_AUTH_DOMAIN,
  measurementId: env.REACT_APP_MEASUREMENT_ID,
  messagingSenderId: env.REACT_APP_MESSAGING_SENDER_ID,
  projectId: env.REACT_APP_PROJECT_ID,
  storageBucket: env.REACT_APP_STORAGE_BUCKET,
};

const required = ["apiKey", "appId", "authDomain", "projectId"];
const missing = required.filter((key) => !config[key]);
if (missing.length > 0) {
  console.error(
    `[generate-firebase-init] 次の環境変数が未設定です: ${missing
      .map((k) => ({
        apiKey: "REACT_APP_API_KEY",
        appId: "REACT_APP_APP_ID",
        authDomain: "REACT_APP_AUTH_DOMAIN",
        projectId: "REACT_APP_PROJECT_ID",
      })[k])
      .join(", ")}`,
  );
  process.exit(1);
}
if (/^https?:\/\//.test(config.authDomain) || config.authDomain.endsWith("/")) {
  console.error(
    "[generate-firebase-init] REACT_APP_AUTH_DOMAIN には https:// や末尾の / を付けず、ドメインだけを指定してください(例: my-app.vercel.app)",
  );
  process.exit(1);
}

// 未設定の項目は出力しない
const output = Object.fromEntries(Object.entries(config).filter(([, v]) => v));

const dir = path.join(__dirname, "..", "public", "__", "firebase");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "init.json"), JSON.stringify(output, null, 2) + "\n");
console.log(`[generate-firebase-init] public/__/firebase/init.json を生成しました (authDomain=${output.authDomain})`);
