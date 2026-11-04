import { apiClient } from "./client";
import type { Message, MessageRoom, SendMessagePayload } from "../types/message";

export const fetchMessageRooms = async (): Promise<MessageRoom[]> => {
  const { data } = await apiClient.get<{ items: MessageRoom[] }>(
    "/api/messages/conversations",
  );
  return data.items ?? [];
};

/** 相手とのメッセージ履歴(直近分・古い順)。取得と同時にサーバー側で既読になる */
export const fetchMessages = async (partnerId: number): Promise<Message[]> => {
  const { data } = await apiClient.get<{ items: Message[] }>(
    `/api/messages/conversations/${partnerId}`,
  );
  return data.items ?? [];
};

export const sendMessage = async (payload: SendMessagePayload): Promise<Message> => {
  const { data } = await apiClient.post<Message>("/api/messages", {
    receiver_id: payload.receiverId,
    product_id: payload.productId,
    content: payload.content,
  });
  return data;
};
