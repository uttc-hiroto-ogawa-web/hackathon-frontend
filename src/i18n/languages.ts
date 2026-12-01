/**
 * 選べる表示言語。バックエンドの translate/lang.go の Languages と同じ内容にすること。
 * 先頭(ja)が既定の言語で、サイトの文言の原文の言語(翻訳はせず、そのまま表示する)。
 */
export const LANGUAGES = [
  { code: "ja", label: "日本語", locale: "ja-JP" },
  { code: "en", label: "English", locale: "en-US" },
  { code: "zh", label: "简体中文", locale: "zh-CN" },
  { code: "ko", label: "한국어", locale: "ko-KR" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANG: LangCode = "ja";

export const isLangCode = (value: unknown): value is LangCode =>
  typeof value === "string" && LANGUAGES.some((l) => l.code === value);

/** 日付・数値の表記に使うロケール */
export const localeOf = (lang: LangCode): string =>
  LANGUAGES.find((l) => l.code === lang)?.locale ?? "ja-JP";
