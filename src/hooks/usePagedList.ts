import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "../api/client";
import { toQueryParams } from "../utils/search";
import type { PageFetcher, ProductSearchParams } from "../types/search";
import { t } from "../i18n/t";

/**
 * 検索条件つきの一覧(出品者ページ・マイページの各タブ)を、ページ単位で取得する。
 * 状態はこのフックの中(コンポーネントのローカル)で持つ。
 * 検索条件が変わったら1ページ目から取り直し、古い応答が新しい結果を上書きしないよう、最新のリクエストだけを反映する。
 */
export const usePagedList = <T,>(
  fetcher: PageFetcher<T>,
  search: ProductSearchParams,
  pageSize: number,
) => {
  const [items, setItems] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);
  // fetcher は呼び出し側で毎回作り直されても、取得のたびに最新のものを使う(依存に入れて無限に再取得しないため)
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const searchKey = JSON.stringify(search);

  // 検索条件が変わったら1ページ目に戻す
  useEffect(() => {
    setPage(1);
  }, [searchKey]);

  const load = useCallback(async () => {
    const current = ++seq.current;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current({
        ...toQueryParams(JSON.parse(searchKey) as ProductSearchParams),
        page,
        limit: pageSize,
      });
      if (current !== seq.current) return;
      setItems(result.items);
      setTotal(result.total);
    } catch (e) {
      if (current !== seq.current) return;
      console.error("一覧の取得に失敗しました", e);
      setItems([]);
      setTotal(0);
      setError(getApiErrorMessage(e, t("一覧を取得できませんでした。時間をおいて再度お試しください。")));
    } finally {
      if (current === seq.current) setIsLoading(false);
    }
  }, [searchKey, page, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    isLoading,
    error,
    setPage,
    reload: load,
  };
};
