import { apiClient } from "./client";
import type { RankingItem, RankingResponse, RankingType } from "../types/ranking";

/** 人気ランキング(上位30件)。未ログインでも取得できる。 */
export const fetchRanking = async (type: RankingType): Promise<RankingItem[]> => {
  const { data } = await apiClient.get<RankingResponse>("/api/rankings", { params: { type } });
  return data.items ?? [];
};

/** 商品詳細ページを開いたことを記録する(ログイン中のみ。出品者本人などはサーバー側で数えられない)。 */
export const recordProductView = async (productId: number): Promise<void> => {
  await apiClient.post(`/api/products/${productId}/view`);
};
