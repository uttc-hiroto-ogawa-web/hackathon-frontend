import { FC } from "react";
import { Link } from "react-router-dom";
import { Base, Cluster, Heading, Text } from "smarthr-ui";
import type { Product } from "../../types/product";
import { formatPrice } from "../../utils/format";
import { useAI } from "../../hooks/useAI";

type ProductCardProps = {
  product: Product;
  onToggleLike?: (productId: string) => void;
  isLiked?: boolean;
};

export const ProductCard: FC<ProductCardProps> = ({
  product,
  onToggleLike,
  isLiked = false,
}) => {
  const { flagInappropriate } = useAI();

  // 不適切コンテンツと判定された商品はカード上に警告バッジを表示する
  const isFlagged = flagInappropriate(product.id);

  return (
    <Base className="product-card" padding={1}>
      <Link to={`/products/${product.id}`} className="product-card__link">
        <img
          src={product.imageUrl}
          alt={product.title}
          className="product-card__image"
        />
        <Heading type="subBlockTitle" className="product-card__title">
          {product.title}
        </Heading>
        <Cluster justify="space-between" align="center">
          <Text weight="bold">{formatPrice(product.price)}</Text>
          {isFlagged && (
            //Check the color
            <Text size="S" className="DANGER">
              要確認
            </Text>
          )}
        </Cluster>
      </Link>
      <button
        type="button"
        className={`product-card__like-button${isLiked ? " is-liked" : ""}`}
        onClick={() => onToggleLike?.(product.id)}
        aria-pressed={isLiked}
        aria-label={isLiked ? "いいねを取り消す" : "いいねする"}
      >
        {isLiked ? "♥" : "♡"} {product.likeCount ?? 0}
      </button>
    </Base>
  );
};

export default ProductCard;
