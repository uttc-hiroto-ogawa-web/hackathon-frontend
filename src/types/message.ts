export type MessageRoom = {
  id: string;
  productId: string;
  productTitle: string;
  partnerId: string;
  partnerName: string;
  lastMessage: string;
  unreadCount: number;
  updatedAt: string;
};

export type Message = {
  id: string;
  roomId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type SendMessagePayload = {
  roomId: string;
  body: string;
};
