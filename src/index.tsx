import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider as JotaiProvider } from "jotai";
import { IntlProvider } from "react-intl";
import { createTheme, ThemeProvider } from "smarthr-ui";
import "smarthr-ui/smarthr-ui.css";
import "./index.css";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import reportWebVitals from "./reportWebVitals";

const theme = createTheme();

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
root.render(
  <React.StrictMode>
    <IntlProvider locale="ja" defaultLocale="ja">
      <ThemeProvider theme={theme}>
        <JotaiProvider>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </JotaiProvider>
      </ThemeProvider>
    </IntlProvider>
  </React.StrictMode>,
);

reportWebVitals();
