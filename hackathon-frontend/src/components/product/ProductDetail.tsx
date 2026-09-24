import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Base, Button, Cluster, Heading, Stack, Text } from 'smarthr-ui';
import type { Product } from '../../types/product';
import { formatPrice, formatDate } from '../../utils/format';
import { QuestionAssistant } from '../ai/QuestionAssistant';
import { useAuth } from '../../hooks/useAuth';

type ProductDetailProps = {
  product: Product;
  isLiked: boolean;
  onToggleLike: (productId: string) => void;
};

export const ProductDetail: FC<ProductDetailProps> = ({
  product,
  isLiked,
  onToggleLike,
}) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const isOwnProduct = currentUser?.id === product.sellerId;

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
            onClick={() => onToggleLike(product.id)}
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
        <QuestionAssistant product={product} />
      </Stack>
    </Stack>
  );
};

export default ProductDetail;
