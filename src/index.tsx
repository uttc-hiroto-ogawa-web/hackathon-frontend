import React from "react";
import ReactDOM from "react-dom/client";
import { IntlProvider } from "react-intl";
import { BrowserRouter } from "react-router-dom";
import { Provider as JotaiProvider } from "jotai";
import { createTheme, ThemeProvider } from "smarthr-ui";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import "smarthr-ui/smarthr-ui.css";

import "./App.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found. Please check public/index.html");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <IntlProvider locale="ja" messages={{}}>
      {/* Jotaiのstoreをアプリ全体のグローバルstateとして提供する */}
      <JotaiProvider>
        <ThemeProvider theme={createTheme()}>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </JotaiProvider>
    </IntlProvider>
  </React.StrictMode>,
);
