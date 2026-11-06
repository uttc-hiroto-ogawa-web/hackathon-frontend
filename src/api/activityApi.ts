import { apiClient } from "./client";
import type { Notifications, Sale } from "../types/activity";

export const fetchNotifications = async (): Promise<Notifications> => {
  const { data } = await apiClient.get<Notifications>("/api/me/notifications");
  return data;
};

/** 自分の商品が売れた記録(新しい順) */
export const fetchMySales = async (): Promise<Sale[]> => {
  const { data } = await apiClient.get<{ items: Sale[] }>("/api/me/sales", {
    params: { limit: 50 },
  });
  return data.items ?? [];
};

/** マイページで売れた商品を確認したことを記録する(ヘッダーのマークが消える) */
export const markSalesSeen = async (): Promise<void> => {
  await apiClient.post("/api/me/sales/seen");
};
