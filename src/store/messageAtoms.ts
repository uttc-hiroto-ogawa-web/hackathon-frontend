import { atom } from "jotai";
import type { Message, MessageRoom } from "../types/message";
import type { PublicUser } from "../types/user";

export const messageRoomsAtom = atom<MessageRoom[]>([]);
// 一覧の取得に失敗したときのメッセージ(失敗を画面に出し、原因不明の「空の一覧」にしない)
export const messageRoomsErrorAtom = atom<string | null>(null);
export const messagesLoadingAtom = atom<boolean>(false);

// 現在選択中のDM相手のユーザーID(一覧・チャット画面・入力フォームで共有する)
export const activePartnerIdAtom = atom<number | null>(null);

// 相手のユーザーIDをキーにメッセージ配列を保持する(画面遷移してもキャッシュを保持)
export const messagesByPartnerAtom = atom<Record<number, Message[]>>({});
export const messageSendingAtom = atom<boolean>(false);
export const messageErrorAtom = atom<string | null>(null);

// まだやり取りが無い相手(商品詳細から初めてDMを送る場合など)の表示名を引くためのキャッシュ
export const partnerProfilesAtom = atom<Record<number, PublicUser>>({});
