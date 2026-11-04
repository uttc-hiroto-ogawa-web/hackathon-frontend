import type { Product } from "./product";

export type PurchaseStatus = "completed" | "cancelled";

export type Purchase = {
  id: number;
  product_id: number;
  product?: Product;
  buyer_id: number;
  shipping_address: string;
  status: PurchaseStatus;
  purchased_at: string;
};

export type PurchaseListResponse = {
  items: Purchase[];
  total: number;
  page: number;
  limit: number;
};
