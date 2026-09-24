import { FC } from 'react';
import { Cluster, Pagination, Text } from 'smarthr-ui';
import { ProductCard } from './ProductCard';
import { Loading } from '../common/Loading';
import type { Product } from '../../types/product';

type ProductListProps = {
  products: Product[];
  isLoading: boolean;
  likedProductIds: Set<string>;
  onToggleLike: (productId: string) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export const ProductList: FC<ProductListProps> = ({
  products,
  isLoading,
  likedProductIds,
  onToggleLike,
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (isLoading) {
    return <Loading text="商品を読み込んでいます..." />;
  }

  if (products.length === 0) {
    return <Text color="TEXT_GREY">該当する商品が見つかりませんでした。</Text>;
  }

  return (
    <div className="product-list">
      <Cluster gap={1.5} className="product-list__grid">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isLiked={likedProductIds.has(product.id)}
            onToggleLike={onToggleLike}
          />
        ))}
      </Cluster>
      {totalPages > 1 && (
        <Pagination
          current={currentPage}
          total={totalPages}
          onSetPage={onPageChange}
          padding={1}
        />
      )}
    </div>
  );
};

export default ProductList;
