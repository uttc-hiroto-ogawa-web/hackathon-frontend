/** ヘッダーのマーク表示用の集計(GET /api/me/notifications) */
export type Notifications = {
  unread_messages: number;
  new_sales: number;
  /** 運営からのお知らせの未読数 */
  unread_notices?: number;
};

/** 出品者向け「売れた商品」の1件(GET /api/me/sales)。配送先は出品者本人にだけ返る */
export type Sale = {
  purchase_id: number;
  product_id: number;
  product_title: string;
  price: number;
  image_url: string;
  buyer_id: number;
  buyer_name: string;
  buyer_deleted?: boolean;
  shipping_address: string;
  purchased_at: string;
  is_new: boolean;
};
