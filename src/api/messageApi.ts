import { apiClient, authHeader } from './client';
import type { Message, MessageRoom, SendMessagePayload } from '../types/message';

export const fetchMessageRooms = async (
  token: string,
): Promise<MessageRoom[]> => {
  const { data } = await apiClient.get<MessageRoom[]>('/api/messages/rooms', {
    headers: authHeader(token),
  });
  return data;
};

export const fetchMessages = async (
  roomId: string,
  token: string,
): Promise<Message[]> => {
  const { data } = await apiClient.get<Message[]>(
    `/api/messages/rooms/${roomId}`,
    { headers: authHeader(token) },
  );
  return data;
};

export const sendMessage = async (
  payload: SendMessagePayload,
  token: string,
): Promise<Message> => {
  const { data } = await apiClient.post<Message>(
    `/api/messages/rooms/${payload.roomId}`,
    { body: payload.body },
    { headers: authHeader(token) },
  );
  return data;
};
