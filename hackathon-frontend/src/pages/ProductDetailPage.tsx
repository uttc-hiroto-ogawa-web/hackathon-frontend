import { FC } from 'react';
import { useParams } from 'react-router-dom';
import { Text } from 'smarthr-ui';
import { ProductDetail } from '../components/product/ProductDetail';
import { Loading } from '../components/common/Loading';
import { useProducts } from '../hooks/useProducts';

export const ProductDetailPage: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { getProductById, likedProductIds, toggleLike, isLoading } =
    useProducts({ pageSize: 1 });

  if (isLoading) {
    return <Loading text="商品情報を読み込んでいます..." />;
  }

  const product = productId ? getProductById(productId) : undefined;

  if (!product) {
    return <Text color="TEXT_ERROR">商品が見つかりませんでした。</Text>;
  }

  return (
    <ProductDetail
      product={product}
      isLiked={likedProductIds.has(product.id)}
      onToggleLike={toggleLike}
    />
  );
};

export default ProductDetailPage;
