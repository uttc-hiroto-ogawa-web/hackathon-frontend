import { apiClient, authHeader } from './client';
import type { CreatePurchasePayload, Purchase } from '../types/purchase';

export const createPurchase = async (
  payload: CreatePurchasePayload,
  token: string,
): Promise<Purchase> => {
  const { data } = await apiClient.post<Purchase>('/api/purchases', payload, {
    headers: authHeader(token),
  });
  return data;
};
