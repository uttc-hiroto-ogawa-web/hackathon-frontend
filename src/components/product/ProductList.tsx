import { FC } from "react";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useProducts } from "../../hooks/useProducts";
import { Loading } from "../common/Loading";
import { ProductCard } from "./ProductCard";
import { t } from "../../i18n/t";

/** 商品一覧(取得は呼び出し元ページの useProductQuery が行う) */
export const ProductList: FC = () => {
  const { products, isLoading, currentPage, totalPages, setPage } = useProducts();

  if (isLoading && products.length === 0) {
    return <Loading />;
  }
  if (products.length === 0) {
    return <Text color="TEXT_GREY">{t("商品が見つかりませんでした。")}</Text>;
  }

  return (
    <Stack gap={1.5}>
      <div className="product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      {totalPages > 1 && (
        <Cluster justify="center" align="center" gap={1}>
          <Button disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>{t("前へ")}</Button>
          <Text>
            {currentPage} / {totalPages}
          </Text>
          <Button
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >{t("次へ")}</Button>
        </Cluster>
      )}
    </Stack>
  );
};

export default ProductList;
