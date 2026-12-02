import { FC } from "react";
import { Link } from "react-router-dom";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useProducts } from "../../hooks/useProducts";
import { resolveImageUrl } from "../../api/client";
import { categoryLabel, type Product } from "../../types/product";
import { decodeEscaped, formatDate, formatPrice } from "../../utils/format";
import { t, userString } from "../../i18n/t";
import { isAdminUser } from "../../utils/role";
import { UserText } from "../../i18n/react";

type Props = {
  product: Product;
  /** 出品日時を表示する(出品者ページなど) */
  showListedAt?: boolean;
};

export const ProductCard: FC<Props> = ({ product: fetched, showListedAt = false }) => {
  const { currentUser } = useAuth();
  const { likedProductIds, toggleLike, getProductById } = useProducts();
  // いいねを押したときの件数の増減は共有キャッシュに反映されるので、件数だけはそちらを使う
  const product = { ...fetched, like_count: getProductById(fetched.id)?.like_count ?? fetched.like_count };
  const liked = likedProductIds.has(product.id);
  const isSold = product.status === "sold";

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card__link">
        <div className="product-card__image-wrap">
          {product.image_url ? (
            <img
              className="product-card__image"
              src={resolveImageUrl(product.image_url)}
              alt={userString(decodeEscaped(product.title))}
              loading="lazy"
            />
          ) : (
            <div className="product-card__image product-card__image--empty">No Image</div>
          )}
          {isSold && <span className="product-card__sold">SOLD</span>}
        </div>
        <Stack gap={0.25} className="product-card__body">
          <Text weight="bold"><UserText text={decodeEscaped(product.title)} /></Text>
          <Text size="S" color="TEXT_GREY">
            {categoryLabel(product.category)}
          </Text>
          <Text weight="bold">{formatPrice(product.price)}</Text>
          {showListedAt && <span className="product-card__date">{t("出品日: {p0}", formatDate(product.created_at))}</span>}
        </Stack>
      </Link>
      <Cluster justify="space-between" align="center" className="product-card__footer">
        <Text size="S" color="TEXT_GREY">
          ♥ {product.like_count}
        </Text>
        {currentUser && currentUser.id !== product.seller_id && !isAdminUser(currentUser) && (
          <Button
            size="S"
            variant={liked ? "primary" : "secondary"}
            aria-pressed={liked}
            onClick={() => void toggleLike(product.id)}
          >
            {liked ? t("いいね済み") : t("いいね")}
          </Button>
        )}
      </Cluster>
    </article>
  );
};

export default ProductCard;
