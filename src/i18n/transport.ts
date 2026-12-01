import { apiClient } from "../api/client";
import {
  getLang,
  loadConfig,
  restoreFromStorage,
  setTransport,
  type I18nConfig,
  type TranslateRequest,
  type TranslateResponse,
} from "./t";

const CONFIG_REFRESH_MS = 10 * 60_000;

/**
 * 多言語対応を始める(起動時に1回)。保存してある言語・翻訳を読み込み、サーバーの設定(使える言語・翻訳ルール)を取得する。
 * 設定を取得できなくても、日本語で使い続けられる。
 */
export const initI18n = (): void => {
  setTransport({
    translate: async (req: TranslateRequest) =>
      (await apiClient.post<TranslateResponse>("/api/i18n/translate", req)).data,
    config: async () => (await apiClient.get<I18nConfig>("/api/i18n/config")).data,
  });
  restoreFromStorage();
  document.documentElement.lang = getLang();
  void loadConfig();
  window.setInterval(() => void loadConfig(), CONFIG_REFRESH_MS);
};
