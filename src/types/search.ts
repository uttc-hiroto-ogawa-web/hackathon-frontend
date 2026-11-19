import type { ProductCategory, ProductCondition } from "./product";

export type SortKey = "created_at" | "price" | "like_count";
export type SortOrder = "asc" | "desc";

/** 並べ替えの項目(バックエンドの許可リストと一致させる) */
export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "created_at", label: "出品日時" },
  { value: "price", label: "商品価格" },
  { value: "like_count", label: "いいね数" },
];

export const ORDER_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: "desc", label: "降順(新しい順・高い順・多い順)" },
  { value: "asc", label: "昇順(古い順・安い順・少ない順)" },
];

/**
 * 商品検索の条件(トップ・出品者ページ・マイページの各リストで共通)。
 * 入力欄の値をそのまま文字列で持つ。サーバーに送る形への変換は utils/search.ts の toQueryParams。
 * キーワードだけ・カテゴリだけなど、他の項目が空でも検索できる。
 */
export type ProductSearchParams = {
  keyword: string;
  /** 除外キーワード(空白区切りで複数) */
  exclude: string;
  category: ProductCategory | "";
  conditions: ProductCondition[];
  minPrice: string;
  maxPrice: string;
  /** 出品日(YYYY-MM-DD)の範囲 */
  listedFrom: string;
  listedTo: string;
  sort: SortKey;
  order: SortOrder;
};

/** 並べ替えの既定は「出品日時の新しい順」 */
export const defaultSearchParams: ProductSearchParams = {
  keyword: "",
  exclude: "",
  category: "",
  conditions: [],
  minPrice: "",
  maxPrice: "",
  listedFrom: "",
  listedTo: "",
  sort: "created_at",
  order: "desc",
};

/** APIのクエリパラメータ(値が undefined の項目は送らない) */
export type ListQuery = Record<string, string | number | undefined>;

export type PageResult<T> = { items: T[]; total: number };

/** 1ページ分を取得する関数(検索条件+page/limit を受け取る) */
export type PageFetcher<T> = (query: ListQuery) => Promise<PageResult<T>>;
