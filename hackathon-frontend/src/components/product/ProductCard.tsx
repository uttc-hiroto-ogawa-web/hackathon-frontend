import { FC } from "react";
import { Link } from "react-router-dom";
import { Base, Cluster, Heading, Text } from "smarthr-ui";
import { useProducts } from "../../hooks/useProducts";
import { useAI } from "../../hooks/useAI";
import { formatPrice } from "../../utils/format";

type ProductCardProps = {
  // どの商品を表示するかのみを受け取り、商品データ自体はJotaiのグローバルキャッシュから取得する
  productId: string;
};

export const ProductCard: FC<ProductCardProps> = ({ productId }) => {
  const { getProductById, likedProductIds, toggleLike } = useProducts();
  const { flagInappropriate } = useAI();

  const product = getProductById(productId);
  if (!product) {
    return null;
  }

  const isLiked = likedProductIds.has(product.id);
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
            <Text size="S" color="TEXT_BLACK" emphasis>
              要確認
            </Text>
          )}
        </Cluster>
      </Link>
      <button
        type="button"
        className={`product-card__like-button${isLiked ? " is-liked" : ""}`}
        onClick={() => toggleLike(product.id)}
        aria-pressed={isLiked}
        aria-label={isLiked ? "いいねを取り消す" : "いいねする"}
      >
        {isLiked ? "♥" : "♡"} {product.likeCount ?? 0}
      </button>
    </Base>
  );
};

export default ProductCard;
