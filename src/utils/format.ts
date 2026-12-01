import { getLocale } from "../i18n/t";

export const formatPrice = (price: number): string =>
  new Intl.NumberFormat(getLocale(), {
    style: "currency",
    currency: "JPY",
  }).format(price);

export const formatDate = (isoString: string): string =>
  new Intl.DateTimeFormat(getLocale(), { dateStyle: "medium" }).format(
    new Date(isoString),
  );

export const formatDateTime = (isoString: string): string =>
  new Intl.DateTimeFormat(getLocale(), {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoString));

const ENTITY_MAP: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
  "&#34;": '"',
  "&#39;": "'",
};

/**
 * バックエンドはXSS対策として保存時に < > & " ' をHTMLエスケープして保存している。
 * 画面に表示するときは元の文字へ戻す。表示はReactがテキストとして扱う(=再エスケープされる)ため、
 * ここで戻してもXSSにはならない。dangerouslySetInnerHTMLには絶対に渡さないこと。
 */
export const decodeEscaped = (value: string | undefined | null): string =>
  (value ?? "").replace(/&(?:lt|gt|amp|#34|#39);/g, (m) => ENTITY_MAP[m] ?? m);
