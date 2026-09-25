import { atom } from 'jotai';
import type { Message, MessageRoom } from '../types/message';

export const messageRoomsAtom = atom<MessageRoom[]>([]);
export const messagesLoadingAtom = atom<boolean>(false);

// 現在選択中のトークルームID（一覧・チャット画面・入力フォームで共有する）
export const activeRoomIdAtom = atom<string | null>(null);

// ルームIDをキーにメッセージ配列を保持する（画面遷移してもキャッシュを保持）
export const messagesByRoomAtom = atom<Record<string, Message[]>>({});
export const messageSendingAtom = atom<boolean>(false);
