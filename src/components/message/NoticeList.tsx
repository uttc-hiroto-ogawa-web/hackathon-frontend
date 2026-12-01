import { FC, useCallback, useEffect, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { fetchMyNotices, markAllNoticesRead, markNoticeRead } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import { useNotifications } from "../../hooks/useNotifications";
import type { UserNotice } from "../../types/admin";
import { decodeEscaped, formatDateTime } from "../../utils/format";
import { Loading } from "../common/Loading";
import { t, tm } from "../../i18n/t";
import { UserText } from "../../i18n/react";

const PAGE_SIZE = 20;

/** 運営からのお知らせ。開くと既読になり、ヘッダーのマークの数が減る */
export const NoticeList: FC = () => {
  const { refresh } = useNotifications();
  const [items, setItems] = useState<UserNotice[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetchMyNotices(page, PAGE_SIZE);
      setItems(r.items);
      setTotal(r.total);
      setError(null);
    } catch (e) {
      setError(getApiErrorMessage(e, t("お知らせを取得できませんでした。")));
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const open = (n: UserNotice, isOpen: boolean) => {
    if (!isOpen || n.is_read) return;
    setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
    markNoticeRead(n.id)
      .then(() => refresh())
      .catch(() => undefined);
  };

  const readAll = async () => {
    try {
      await markAllNoticesRead();
      setItems((prev) => prev.map((x) => ({ ...x, is_read: true })));
      await refresh();
    } catch (e) {
      setError(getApiErrorMessage(e, t("既読にできませんでした。")));
    }
  };

  if (isLoading) return <Loading />;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasUnread = items.some((n) => !n.is_read);

  return (
    <Stack gap={1}>
      {error && (
        <ResponseMessage status="error" role="alert">
          {tm(error)}
        </ResponseMessage>
      )}
      {items.length === 0 && !error && <Text color="TEXT_GREY">{t("運営からのお知らせはありません。")}</Text>}
      {hasUnread && (
        <div>
          <Button size="S" onClick={() => void readAll()}>{t("すべて既読にする")}</Button>
        </div>
      )}
      <ul className="log-list">
        {items.map((n) => (
          <li key={n.id}>
            <details className="log-item" onToggle={(e) => open(n, (e.currentTarget as HTMLDetailsElement).open)}>
              <summary>
                <span className="log-icon" role="img" aria-label={t("運営からのお知らせ")}>
                  📢
                </span>
                <time className="log-time">{formatDateTime(n.created_at)}</time>
                <span className="log-summary"><UserText text={decodeEscaped(n.title)} /></span>
                {!n.is_read && (
                  <span className="header-badge" role="status" aria-label={t("未読")}>{t("新着")}</span>
                )}
              </summary>
              <p className="notice-body"><UserText text={decodeEscaped(n.body)} /></p>
            </details>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <Cluster justify="center" align="center" gap={1}>
          <Button size="S" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t("前へ")}</Button>
          <Text>
            {page} / {totalPages}
          </Text>
          <Button size="S" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>{t("次へ")}</Button>
        </Cluster>
      )}
    </Stack>
  );
};

export default NoticeList;
