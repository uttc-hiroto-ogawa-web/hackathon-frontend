import { FC, useState } from 'react';
import { Cluster, Heading, Input, Select, Stack } from 'smarthr-ui';
import { ProductList } from '../components/product/ProductList';
import { useProducts } from '../hooks/useProducts';
import type { ProductCategory } from '../types/product';

const CATEGORY_OPTIONS: { value: ProductCategory | 'ALL'; label: string }[] = [
  { value: 'ALL', label: 'すべてのカテゴリ' },
  { value: 'FASHION', label: 'ファッション' },
  { value: 'ELECTRONICS', label: '家電・スマホ' },
  { value: 'BOOK', label: '本・雑誌' },
  { value: 'HOBBY', label: 'ホビー・グッズ' },
  { value: 'OTHER', label: 'その他' },
];

export const ProductPage: FC = () => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'ALL'>('ALL');

  const {
    products,
    isLoading,
    likedProductIds,
    toggleLike,
    currentPage,
    totalPages,
    setPage,
  } = useProducts({
    pageSize: 12,
    keyword,
    category: category === 'ALL' ? undefined : category,
  });

  return (
    <Stack gap={1.5} className="product-page">
      <Heading type="screenTitle">商品一覧</Heading>
      <Cluster gap={1}>
        <Input
          placeholder="キーワードで検索"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          width="16rem"
        />
        <Select
          value={category}
          onChange={(e) =>
            setCategory(e.target.value as ProductCategory | 'ALL')
          }
          options={CATEGORY_OPTIONS}
        />
      </Cluster>
      <ProductList
        products={products}
        isLoading={isLoading}
        likedProductIds={likedProductIds}
        onToggleLike={toggleLike}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </Stack>
  );
};

export default ProductPage;
