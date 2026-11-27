import { atom } from "jotai";
import type { Notifications, Sale } from "../types/activity";

export const emptyNotifications: Notifications = { unread_messages: 0, new_sales: 0, unread_notices: 0 };

// ヘッダーのマーク表示(未読メッセージ・未確認の売却)
export const notificationsAtom = atom<Notifications>(emptyNotifications);

// マイページの「売れた商品」
export const mySalesAtom = atom<Sale[]>([]);
