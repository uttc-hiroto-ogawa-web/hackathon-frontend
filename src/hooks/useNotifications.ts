import { useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect } from "react";
import { emptyNotifications, notificationsAtom } from "../store/activityAtoms";
import { fetchNotifications } from "../api/activityApi";
import { useAuth } from "./useAuth";

const POLL_INTERVAL_MS = 15 * 1000;

/**
 * ヘッダーのマーク(未読メッセージ・マイページ未確認の売却)を同期する。App で1回だけ呼ぶ。
 * ログイン中は15秒ごとに取得し、画面を開き直したときにも取り直す。
 */
export const useNotificationSync = () => {
  const { currentUser } = useAuth();
  const setNotifications = useSetAtom(notificationsAtom);

  useEffect(() => {
    if (!currentUser) {
      setNotifications(emptyNotifications);
      return;
    }
    let isMounted = true;
    const load = () =>
      fetchNotifications()
        .then((n) => {
          if (isMounted) setNotifications(n);
        })
        .catch((error) => console.error("通知の取得に失敗しました", error));

    void load();
    const timerId = window.setInterval(() => void load(), POLL_INTERVAL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      isMounted = false;
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [currentUser, setNotifications]);
};

/** 通知の参照と、画面操作に合わせた即時更新 */
export const useNotifications = () => {
  const notifications = useAtomValue(notificationsAtom);
  const setNotifications = useSetAtom(notificationsAtom);

  const refresh = useCallback(async () => {
    try {
      setNotifications(await fetchNotifications());
    } catch (error) {
      console.error("通知の取得に失敗しました", error);
    }
  }, [setNotifications]);

  /** マイページで売れた商品を確認した後、マークを即座に消す */
  const clearNewSales = useCallback(
    () => setNotifications((prev) => ({ ...prev, new_sales: 0 })),
    [setNotifications],
  );

  return { notifications, refresh, clearNewSales };
};

export default useNotifications;
