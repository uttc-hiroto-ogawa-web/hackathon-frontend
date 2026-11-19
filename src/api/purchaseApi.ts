import { apiClient } from "./client";
import type { Purchase, PurchaseListResponse } from "../types/purchase";
import type { ListQuery } from "../types/search";

export const createPurchase = async (
  productId: number,
  shippingAddress: string,
): Promise<Purchase> => {
  const { data } = await apiClient.post<Purchase>(
    `/api/products/${productId}/purchase`,
    { shipping_address: shippingAddress },
  );
  return data;
};

export const fetchMyPurchases = async (query: ListQuery = { limit: 50 }): Promise<PurchaseListResponse> => {
  const { data } = await apiClient.get<PurchaseListResponse>("/api/purchases/me", {
    params: query,
  });
  return data;
};
