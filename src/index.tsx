import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Provider as JotaiProvider } from "jotai";
import { IntlProvider } from "react-intl";
import { createTheme, ThemeProvider } from "smarthr-ui";
import "smarthr-ui/smarthr-ui.css";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import { I18nBoundary } from "./i18n/react";
import { initI18n } from "./i18n/transport";
import reportWebVitals from "./reportWebVitals";

const theme = createTheme();

// 多言語対応(言語の保存値の読み込みと、翻訳設定の取得)
initI18n();

// 未保存の変更があるときにページ移動を止める(useBlocker)には、データルーターが必要。
// すべてのパスを、App 内の <Routes> で処理する(従来のBrowserRouterと同じ動作)。
const router = createBrowserRouter([
  {
    path: "*",
    // 言語の切り替え・翻訳の到着のたびに、画面全体を描き直す(I18nBoundary)
    element: (
      <I18nBoundary
        render={() => (
          <AuthProvider>
            <App />
          </AuthProvider>
        )}
      />
    ),
  },
]);

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    <IntlProvider locale="ja" defaultLocale="ja">
      <ThemeProvider theme={theme}>
        <JotaiProvider>
          <RouterProvider router={router} />
        </JotaiProvider>
      </ThemeProvider>
    </IntlProvider>
  </React.StrictMode>,
);

reportWebVitals();
