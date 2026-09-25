import { FC, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSetAtom } from 'jotai';
import { Base, Button, Cluster, Heading, Stack, Text } from 'smarthr-ui';
import { currentProductIdAtom } from '../../store/productAtoms';
import { useProductDetail, useProducts } from '../../hooks/useProducts';
import { useAuth } from '../../hooks/useAuth';
import { formatDate, formatPrice } from '../../utils/format';
import { QuestionAssistant } from '../ai/QuestionAssistant';
import { Loading } from '../common/Loading';

export const ProductDetail: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { product, isLoading } = useProductDetail(productId);
  const { likedProductIds, toggleLike } = useProducts();
  const setCurrentProductId = useSetAtom(currentProductIdAtom);

  // 表示中の商品IDをグローバルstateに反映し、QuestionAssistantなど他コンポーネントと共有する
  useEffect(() => {
    setCurrentProductId(productId ?? null);
    return () => setCurrentProductId(null);
  }, [productId, setCurrentProductId]);

  if (isLoading) {
    return <Loading text="商品情報を読み込んでいます..." />;
  }

  if (!product) {
    return <Text color="TEXT_BLACK" emphasis>商品が見つかりませんでした。</Text>;
  }

  const isOwnProduct = currentUser?.id === product.sellerId;
  const isLiked = likedProductIds.has(product.id);

  return (
    <Stack gap={2} className="product-detail">
      <img
        src={product.imageUrl}
        alt={product.title}
        className="product-detail__image"
      />
      <Stack gap={1}>
        <Cluster justify="space-between" align="flex-start">
          <Heading className="screenTitle">{product.title}</Heading>
          <button
            type="button"
            className={`product-detail__like-button${isLiked ? ' is-liked' : ''}`}
            onClick={() => toggleLike(product.id)}
            aria-pressed={isLiked}
          >
            {isLiked ? '♥' : '♡'} {product.likeCount ?? 0}
          </button>
        </Cluster>
        <Text size="XL" weight="bold">
          {formatPrice(product.price)}
        </Text>
        <Text>{product.description}</Text>
        <Base padding={1}>
          <Stack gap={0.5}>
            <Text size="S" color="TEXT_GREY">
              カテゴリ: {product.category}
            </Text>
            <Text size="S" color="TEXT_GREY">
              コンディション: {product.condition}
            </Text>
            <Text size="S" color="TEXT_GREY">
              出品日: {formatDate(product.createdAt)}
            </Text>
          </Stack>
        </Base>
        {!isOwnProduct && (
          <Button
            variant="primary"
            wide
            disabled={product.status !== 'ON_SALE'}
            onClick={() => navigate(`/purchase/${product.id}`)}
          >
            {product.status === 'ON_SALE' ? '購入手続きへ進む' : '売却済み'}
          </Button>
        )}
        <QuestionAssistant />
      </Stack>
    </Stack>
  );
};

export default ProductDetail;
