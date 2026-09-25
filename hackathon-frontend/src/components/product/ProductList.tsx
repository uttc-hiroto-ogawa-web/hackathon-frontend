import { FC, useEffect } from 'react';
import { Cluster, Pagination, Text } from 'smarthr-ui';
import { ProductCard } from './ProductCard';
import { Loading } from '../common/Loading';
import { useProducts } from '../../hooks/useProducts';
import { useAI } from '../../hooks/useAI';

export const ProductList: FC = () => {
  const { products, isLoading, currentPage, totalPages, setPage } = useProducts();
  const { scanProductsForInappropriateContent } = useAI();

  // 表示中の商品に対してAIによる不適切コンテンツ検出を実行する
  useEffect(() => {
    if (products.length > 0) {
      scanProductsForInappropriateContent(products);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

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
          <ProductCard key={product.id} productId={product.id} />
        ))}
      </Cluster>
      {totalPages > 1 && (
        <Pagination
          current={currentPage}
          total={totalPages}
          onClick={setPage}
          padding={1}
        />
      )}
    </div>
  );
};

export default ProductList;
