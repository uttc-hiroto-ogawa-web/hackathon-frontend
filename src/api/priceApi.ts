import { apiClient } from "./client";
import type { PriceAnalysis } from "../types/price";

// 外部サイトの検索(1秒に1回の制限)と画像照合(AI)を行うため時間がかかる
const PRICE_TIMEOUT_MS = 240000;

/** 出品前: 商品名と画像から、インターネット上の価格分布を調べる */
export const analyzeListingPrice = async (title: string, image: File): Promise<PriceAnalysis> => {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("image", image);
  const { data } = await apiClient.post<PriceAnalysis>("/api/price/analyze", formData, {
    timeout: PRICE_TIMEOUT_MS,
  });
  return data;
};

/** 商品詳細: 出品済み商品の価格分布(サーバーに一定期間保存される) */
export const fetchProductPriceDistribution = async (productId: number): Promise<PriceAnalysis> => {
  const { data } = await apiClient.get<PriceAnalysis>(
    `/api/products/${productId}/price-distribution`,
    { timeout: PRICE_TIMEOUT_MS },
  );
  return data;
};
