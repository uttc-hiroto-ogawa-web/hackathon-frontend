import { FC } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useProducts } from "../../hooks/useProducts";
import { resolveImageUrl } from "../../api/client";
import {
  categoryLabel,
  conditionLabel,
  type Product,
} from "../../types/product";
import { decodeEscaped, formatDate, formatPrice } from "../../utils/format";

type Props = {
  product: Product;
};

export const ProductDetail: FC<Props> = ({ product }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { likedProductIds, toggleLike } = useProducts();
  const liked = likedProductIds.has(product.id);
  const isOwner = currentUser?.id === product.seller_id;
  const isSold = product.status === "sold";

  return (
    <div className="product-detail">
      <div className="product-detail__image-wrap">
        {product.image_url ? (
          <img
            className="product-detail__image"
            src={resolveImageUrl(product.image_url)}
            alt={decodeEscaped(product.title)}
          />
        ) : (
          <div className="product-detail__image product-card__image--empty">No Image</div>
        )}
        {isSold && <span className="product-card__sold">SOLD</span>}
      </div>
      <Stack gap={1}>
        <h2 className="product-detail__title">{decodeEscaped(product.title)}</h2>
        <Text size="L" weight="bold">
          {formatPrice(product.price)}
        </Text>
        <Cluster gap={1}>
          <Text size="S" color="TEXT_GREY">
            カテゴリ: {categoryLabel(product.category)}
          </Text>
          <Text size="S" color="TEXT_GREY">
            状態: {conditionLabel(product.condition)}
          </Text>
          <Text size="S" color="TEXT_GREY">
            出品日: {formatDate(product.created_at)}
          </Text>
        </Cluster>
        <Text size="S" color="TEXT_GREY">
          出品者: {decodeEscaped(product.seller?.username ?? "不明")} / ♥ {product.like_count}
        </Text>
        <Text className="product-detail__description">
          {decodeEscaped(product.description)}
        </Text>

        <Cluster gap={1}>
          {!isOwner && !isSold && (
            <Button
              variant="primary"
              onClick={() =>
                currentUser
                  ? navigate(`/purchase/${product.id}`)
                  : navigate("/login")
              }
            >
              購入手続きへ
            </Button>
          )}
          {currentUser && !isOwner && (
            <>
              <Button
                variant={liked ? "primary" : "secondary"}
                aria-pressed={liked}
                onClick={() => void toggleLike(product.id)}
              >
                {liked ? "いいね済み" : "いいね"}
              </Button>
              <Button
                onClick={() =>
                  navigate(`/messages/${product.seller_id}?product=${product.id}`)
                }
              >
                出品者にメッセージ
              </Button>
            </>
          )}
          {isOwner && <Text color="TEXT_GREY">あなたの出品です</Text>}
        </Cluster>
      </Stack>
    </div>
  );
};

export default ProductDetail;
