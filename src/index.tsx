import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider as JotaiProvider } from "jotai";
import { createTheme, ThemeProvider } from "smarthr-ui";
import App from "./App";
import { AuthProvider } from "./contexts/AuthContext";
import "./App.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found. Please check public/index.html");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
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
  </React.StrictMode>,
);
