export type PurchaseStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export type Purchase = {
  id: string;
  productId: string;
  buyerId: string;
  shippingAddress: string;
  status: PurchaseStatus;
  createdAt: string;
};

export type CreatePurchasePayload = {
  productId: string;
  shippingAddress: string;
};
