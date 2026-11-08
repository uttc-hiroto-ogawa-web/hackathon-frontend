/** DM一覧の1行(相手ごとの最新メッセージ) */
export type MessageRoom = {
  partner_id: number;
  partner_name: string;
  /** 相手のプロフィール画像(退会済みの相手は空) */
  partner_avatar_url?: string;
  partner_deleted?: boolean;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  /** 最新メッセージが紐づく商品(商品への問い合わせの場合) */
  product_id?: number;
  product_title?: string;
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
