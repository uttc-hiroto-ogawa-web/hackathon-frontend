import { FC, useState } from "react";
import { Button, Cluster, FormControl, Input, Select, Stack } from "smarthr-ui";
import { useMemo } from "react";
import { useProductQuery } from "../hooks/useProducts";
import { ProductList } from "../components/product/ProductList";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { CATEGORY_OPTIONS, type ProductCategory } from "../types/product";

const categorySelect = [
  { value: "", label: "すべて" },
  ...CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
];

export const ProductPage: FC = () => {
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<ProductCategory | "">("");

  const options = useMemo(
    () => ({ keyword, category: category || undefined, pageSize: 8 }),
    [keyword, category],
  );
  useProductQuery(options);

  return (
    <Stack gap={1.5}>
      <ScreenTitle>商品一覧</ScreenTitle>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setKeyword(keywordInput.trim());
        }}
      >
        <Cluster gap={1} align="end">
          <FormControl label="キーワード">
            <Input
              name="keyword"
              value={keywordInput}
              maxLength={50}
              onChange={(e) => setKeywordInput(e.target.value)}
            />
          </FormControl>
          <FormControl label="カテゴリ">
            <Select
              name="category"
              options={categorySelect}
              value={category}
              onChangeValue={(value) => setCategory(value as ProductCategory | "")}
            />
          </FormControl>
          <Button type="submit" variant="primary">
            検索
          </Button>
        </Cluster>
      </form>
      <ProductList />
    </Stack>
  );
};

export default ProductPage;
