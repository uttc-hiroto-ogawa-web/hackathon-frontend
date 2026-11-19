import { apiClient } from "./client";
import type { Notifications, Sale } from "../types/activity";
import type { ListQuery } from "../types/search";

export const fetchNotifications = async (): Promise<Notifications> => {
  const { data } = await apiClient.get<Notifications>("/api/me/notifications");
  return data;
};

/** 自分の商品が売れた記録(新しい順) */
export const fetchMySales = async (query: ListQuery = { limit: 50 }): Promise<Sale[]> => {
  const { items } = await fetchMySalesPage(query);
  return items;
};

/** 売れた商品(検索条件・ページ指定つき) */
export const fetchMySalesPage = async (
  query: ListQuery,
): Promise<{ items: Sale[]; total: number }> => {
  const { data } = await apiClient.get<{ items: Sale[]; total: number }>("/api/me/sales", {
    params: query,
  });
  return { items: data.items ?? [], total: data.total ?? 0 };
};

/** マイページで売れた商品を確認したことを記録する(ヘッダーのマークが消える) */
export const markSalesSeen = async (): Promise<void> => {
  await apiClient.post("/api/me/sales/seen");
};
