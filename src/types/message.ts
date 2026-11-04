/** DM一覧の1行(相手ごとの最新メッセージ) */
export type MessageRoom = {
  partner_id: number;
  partner_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
};

export type Message = {
  id: number;
  product_id?: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
};

export type SendMessagePayload = {
  receiverId: number;
  content: string;
  productId?: number;
};
