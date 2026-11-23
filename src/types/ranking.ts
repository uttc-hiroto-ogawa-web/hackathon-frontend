import type { Product } from "./product";

/** ランキングの種類。views: 出品者以外のログイン済みユーザーによる商品ページのアクセス数 / likes: 同じくいいね数 */
export type RankingType = "views" | "likes";

export type RankingItem = {
  rank: number;
  /** アクセス数 または いいね数(種類による) */
  count: number;
  product: Product;
};

export type RankingResponse = {
  type: RankingType;
  items: RankingItem[];
};

export const RANKING_TABS: { id: RankingType; label: string; unit: string }[] = [
  { id: "views", label: "アクセス数ランキング", unit: "アクセス" },
  { id: "likes", label: "いいね数ランキング", unit: "いいね" },
];
