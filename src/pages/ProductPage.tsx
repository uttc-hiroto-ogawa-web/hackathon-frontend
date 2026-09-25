import { FC, useState } from 'react';
import { Cluster, Heading, Input, Select, Stack } from 'smarthr-ui';
import { ProductList } from '../components/product/ProductList';
import { useProductQuery } from '../hooks/useProducts';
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
  // 検索条件はこのページ限定のUI状態としてローカルに保持し、
  // グローバルなフィルタ(productFilterAtom)にはuseProductQuery経由で反映する
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<ProductCategory | 'ALL'>('ALL');

  useProductQuery({
    pageSize: 12,
    keyword,
    category: category === 'ALL' ? undefined : category,
  });

  return (
    <Stack gap={1.5} className="product-page">
      <Heading className="screenTitle">商品一覧</Heading>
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
      <ProductList />
    </Stack>
  );
};

export default ProductPage;
