import { FC, useState } from "react";
import { Stack } from "smarthr-ui";
import { useMemo } from "react";
import { useProductQuery } from "../hooks/useProducts";
import { ProductList } from "../components/product/ProductList";
import { ProductSearchForm } from "../components/search/ProductSearchForm";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { defaultSearchParams, type ProductSearchParams } from "../types/search";
import { t } from "../i18n/t";

export const ProductPage: FC = () => {
  const [search, setSearch] = useState<ProductSearchParams>(defaultSearchParams);

  const options = useMemo(() => ({ search, pageSize: 8 }), [search]);
  useProductQuery(options);

  return (
    <Stack gap={1.5}>
      <ScreenTitle>{t("商品一覧")}</ScreenTitle>
      <ProductSearchForm value={search} onSearch={setSearch} />
      <ProductList />
    </Stack>
  );
};

export default ProductPage;
