import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect } from "react";
import {
  activePartnerIdAtom,
  messageErrorAtom,
  messageRoomsErrorAtom,
  messageRoomsAtom,
  messageSendingAtom,
  messagesByPartnerAtom,
  messagesLoadingAtom,
  partnerProfilesAtom,
} from "../store/messageAtoms";
import {
  fetchMessageRooms,
  fetchMessages,
  sendMessage as sendMessageApi,
} from "../api/messageApi";
import { fetchPublicProfile } from "../api/userApi";
import { getApiErrorMessage } from "../api/client";
import type { Message } from "../types/message";
import { fetchNotifications } from "../api/activityApi";
import { notificationsAtom } from "../store/activityAtoms";
import { useAuth } from "./useAuth";
import { t } from "../i18n/t";

const POLL_INTERVAL_MS = 10 * 1000;

/**
 * DMの取得(一覧・選択中の会話)を担当する。MessagesPage で1回だけ呼び出す。
 * WebSocketの代わりに10秒ごとのポーリングで新着を反映する。
 */
export const useMessageSync = (partnerId: number | undefined) => {
  const { currentUser } = useAuth();
  const setRooms = useSetAtom(messageRoomsAtom);
  const setMessagesByPartner = useSetAtom(messagesByPartnerAtom);
  const setIsLoading = useSetAtom(messagesLoadingAtom);
  const setActivePartnerId = useSetAtom(activePartnerIdAtom);
  const setProfiles = useSetAtom(partnerProfilesAtom);
  const setRoomsError = useSetAtom(messageRoomsErrorAtom);
  const setNotifications = useSetAtom(notificationsAtom);

  useEffect(() => {
    setActivePartnerId(partnerId ?? null);
    return () => setActivePartnerId(null);
  }, [partnerId, setActivePartnerId]);

  // 相手の表示名(まだやり取りが無い相手でも名前を出せるように公開プロフィールを取得)
  useEffect(() => {
    if (!currentUser || !partnerId) return;
    let isMounted = true;
    fetchPublicProfile(partnerId)
      .then((profile) => {
        if (isMounted) setProfiles((prev) => ({ ...prev, [partnerId]: profile }));
      })
      .catch((error) => console.error("相手の情報の取得に失敗しました", error));
    return () => {
      isMounted = false;
    };
  }, [currentUser, partnerId, setProfiles]);

  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;
    let first = true;

    const load = async () => {
      if (first) setIsLoading(true);
      try {
        const rooms = await fetchMessageRooms();
        if (isMounted) {
          setRooms(rooms);
          setRoomsError(null);
        }
        if (partnerId) {
          const messages = await fetchMessages(partnerId);
          if (isMounted) {
            setMessagesByPartner((prev) => ({ ...prev, [partnerId]: messages }));
          }
        }
        // 会話を開くとサーバー側で既読になるため、ヘッダーの未読マークも取り直す
        const latest = await fetchNotifications();
        if (isMounted) setNotifications(latest);
      } catch (error) {
        console.error("メッセージの取得に失敗しました", error);
        if (isMounted) setRoomsError("メッセージを取得できませんでした。時間をおいて再度お試しください。");
      } finally {
        if (isMounted && first) setIsLoading(false);
        first = false;
      }
    };

    void load();
    const timerId = window.setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => {
      isMounted = false;
      window.clearInterval(timerId);
    };
  }, [currentUser, partnerId, setIsLoading, setMessagesByPartner, setNotifications, setRooms, setRoomsError]);
};

/** DMの状態を参照し、送信などの操作を行う(一覧・チャット・入力フォームから利用) */
export const useMessages = () => {
  const rooms = useAtomValue(messageRoomsAtom);
  const messagesByPartner = useAtomValue(messagesByPartnerAtom);
  const profiles = useAtomValue(partnerProfilesAtom);
  const isLoading = useAtomValue(messagesLoadingAtom);
  const activePartnerId = useAtomValue(activePartnerIdAtom);
  const [isSending, setIsSending] = useAtom(messageSendingAtom);
  const [sendError, setSendError] = useAtom(messageErrorAtom);
  const setMessagesByPartner = useSetAtom(messagesByPartnerAtom);
  const setRooms = useSetAtom(messageRoomsAtom);

  const activeRoom = rooms.find((room) => room.partner_id === activePartnerId);
  const activePartnerName =
    activeRoom?.partner_name ??
    (activePartnerId ? profiles[activePartnerId]?.username : undefined);
  const activePartnerAvatarUrl = activeRoom
    ? activeRoom.partner_avatar_url
    : activePartnerId
      ? profiles[activePartnerId]?.avatar_url
      : undefined;
  const activePartnerDeleted = activeRoom
    ? Boolean(activeRoom.partner_deleted)
    : activePartnerId
      ? Boolean(profiles[activePartnerId]?.is_deleted)
      : false;
  const messages: Message[] = activePartnerId ? (messagesByPartner[activePartnerId] ?? []) : [];

  /** 送信する。成功なら true */
  const sendMessage = useCallback(
    async (content: string, productId?: number): Promise<boolean> => {
      if (!activePartnerId) return false;
      setSendError(null);
      setIsSending(true);
      try {
        const message = await sendMessageApi({
          receiverId: activePartnerId,
          content,
          productId,
        });
        setMessagesByPartner((prev) => ({
          ...prev,
          [activePartnerId]: [...(prev[activePartnerId] ?? []), message],
        }));
        fetchMessageRooms()
          .then(setRooms)
          .catch(() => undefined);
        return true;
      } catch (error) {
        console.error("メッセージの送信に失敗しました", error);
        setSendError(
          getApiErrorMessage(error, t("メッセージの送信に失敗しました。")),
        );
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [activePartnerId, setIsSending, setMessagesByPartner, setRooms, setSendError],
  );

  return {
    rooms,
    activePartnerId,
    activePartnerName,
    activePartnerAvatarUrl,
    activePartnerDeleted,
    messages,
    isLoading,
    isSending,
    sendError,
    sendMessage,
  };
};

export default useMessages;
