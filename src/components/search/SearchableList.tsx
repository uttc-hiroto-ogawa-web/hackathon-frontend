import { ReactNode, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { usePagedList } from "../../hooks/usePagedList";
import { defaultSearchParams, type PageFetcher, type ProductSearchParams } from "../../types/search";
import { Loading } from "../common/Loading";
import { ProductSearchForm } from "./ProductSearchForm";

type Props<T> = {
  /** 検索条件とページを受け取り、1ページ分を返す */
  fetchPage: PageFetcher<T>;
  /** 取得した1ページ分の表示 */
  renderItems: (items: T[], reload: () => Promise<void>) => ReactNode;
  emptyText?: string;
  pageSize?: number;
};

/**
 * 検索フォーム + 結果一覧 + ページ送りの組み合わせ。
 * 出品者ページ・マイページの各タブが、取得関数と表示だけを渡して使う(検索機能を全画面で共通にするため)。
 */
export const SearchableList = <T,>({
  fetchPage,
  renderItems,
  emptyText = "該当する商品はありません。",
  pageSize = 12,
}: Props<T>) => {
  const [search, setSearch] = useState<ProductSearchParams>(defaultSearchParams);
  const { items, total, page, totalPages, isLoading, error, setPage, reload } = usePagedList(
    fetchPage,
    search,
    pageSize,
  );

  return (
    <Stack gap={1.5}>
      <ProductSearchForm value={search} onSearch={setSearch} />
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {isLoading && items.length === 0 ? (
        <Loading />
      ) : !error && items.length === 0 ? (
        <Text color="TEXT_GREY">{emptyText}</Text>
      ) : (
        <>
          <Text size="S" color="TEXT_GREY">
            {total}件
          </Text>
          {renderItems(items, reload)}
          {totalPages > 1 && (
            <Cluster justify="center" align="center" gap={1}>
              <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                前へ
              </Button>
              <Text>
                {page} / {totalPages}
              </Text>
              <Button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                次へ
              </Button>
            </Cluster>
          )}
        </>
      )}
    </Stack>
  );
};

export default SearchableList;
