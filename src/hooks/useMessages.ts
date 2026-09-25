import { useAtom } from 'jotai';
import { useCallback, useEffect } from 'react';
import {
  activeRoomIdAtom,
  messageRoomsAtom,
  messageSendingAtom,
  messagesByRoomAtom,
  messagesLoadingAtom,
} from '../store/messageAtoms';
import {
  fetchMessageRooms,
  fetchMessages,
  sendMessage as sendMessageApi,
} from '../api/messageApi';
import { useAuth } from './useAuth';

export const useMessages = () => {
  const { firebaseUser } = useAuth();
  const [rooms, setRooms] = useAtom(messageRoomsAtom);
  const [messagesByRoom, setMessagesByRoom] = useAtom(messagesByRoomAtom);
  const [isLoading, setIsLoading] = useAtom(messagesLoadingAtom);
  const [isSending, setIsSending] = useAtom(messageSendingAtom);
  const [activeRoomId, setActiveRoomId] = useAtom(activeRoomIdAtom);

  // トークルーム一覧を取得する
  useEffect(() => {
    if (!firebaseUser) {
      return;
    }
    let isMounted = true;
    (async () => {
      setIsLoading(true);
      try {
        const token = await firebaseUser.getIdToken();
        const fetchedRooms = await fetchMessageRooms(token);
        if (isMounted) {
          setRooms(fetchedRooms);
        }
      } catch (error) {
        console.error('トーク一覧の取得に失敗しました', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [firebaseUser, setIsLoading, setRooms]);

  // 選択中のルームのメッセージを取得する
  useEffect(() => {
    if (!firebaseUser || !activeRoomId) {
      return;
    }
    let isMounted = true;
    (async () => {
      try {
        const token = await firebaseUser.getIdToken();
        const roomMessages = await fetchMessages(activeRoomId, token);
        if (isMounted) {
          setMessagesByRoom((prev) => ({ ...prev, [activeRoomId]: roomMessages }));
        }
      } catch (error) {
        console.error('メッセージの取得に失敗しました', error);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [activeRoomId, firebaseUser, setMessagesByRoom]);

  const selectRoom = useCallback(
    (roomId: string) => setActiveRoomId(roomId),
    [setActiveRoomId],
  );

  const sendMessage = useCallback(
    async (body: string) => {
      if (!firebaseUser || !activeRoomId) {
        return;
      }
      setIsSending(true);
      try {
        const token = await firebaseUser.getIdToken();
        const message = await sendMessageApi({ roomId: activeRoomId, body }, token);
        setMessagesByRoom((prev) => ({
          ...prev,
          [activeRoomId]: [...(prev[activeRoomId] ?? []), message],
        }));
      } catch (error) {
        console.error('メッセージの送信に失敗しました', error);
      } finally {
        setIsSending(false);
      }
    },
    [activeRoomId, firebaseUser, setIsSending, setMessagesByRoom],
  );

  const activeRoom = rooms.find((room) => room.id === activeRoomId);
  const messages = activeRoomId ? messagesByRoom[activeRoomId] ?? [] : [];

  return {
    rooms,
    activeRoomId,
    activeRoom,
    messages,
    isLoading,
    isSending,
    selectRoom,
    sendMessage,
  };
};

export default useMessages;
