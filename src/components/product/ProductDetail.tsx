import { FC, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { useCancelListing, useProducts } from "../../hooks/useProducts";
import { fetchProductPriceDistribution } from "../../api/priceApi";
import { PriceDistribution } from "./PriceDistribution";
import { productVideoUrl } from "../../api/videoApi";
import { Avatar } from "../common/Avatar";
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
  const cancelListing = useCancelListing();
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  // 自分の出品の取り消し(マイページからだけでなく、商品詳細ページからも行える)
  const handleCancel = async () => {
    if (!window.confirm(`「${decodeEscaped(product.title)}」の出品を取り消します。この操作は元に戻せません。よろしいですか?`)) {
      return;
    }
    setIsCancelling(true);
    setCancelError(null);
    const result = await cancelListing(product.id);
    if (result.ok) {
      navigate("/mypage", { replace: true });
      return;
    }
    setCancelError(result.message);
    setIsCancelling(false);
  };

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
        {/* ユーザーアイコン・ユーザー名から、出品者の情報ページへ移動できる */}
        <Cluster gap={0.5} align="center">
          <Link to={`/users/${product.seller_id}`} aria-label="出品者の情報ページへ">
            <Avatar url={product.seller?.avatar_url} name={product.seller?.username ?? "?"} size={40} />
          </Link>
          <Text size="S" color="TEXT_GREY">
            出品者:{" "}
            <Link to={`/users/${product.seller_id}`}>{decodeEscaped(product.seller?.username ?? "不明")}</Link>
            {product.seller?.is_deleted && "（退会済み）"} / ♥ {product.like_count}
          </Text>
        </Cluster>
        {/* AIで10秒に短縮された商品動画。商品詳細ページを開いたときだけ読み込む(一覧には出ない) */}
        {product.has_video && (
          <video
            className="product-detail__video"
            src={productVideoUrl(product.id)}
            controls
            muted
            playsInline
            preload="metadata"
          />
        )}
        <Text className="product-detail__description">
          {decodeEscaped(product.description)}
        </Text>

        {currentUser ? (
          <PriceDistribution
            buttonLabel="インターネット上の価格分布を見る"
            load={() => fetchProductPriceDistribution(product.id)}
          />
        ) : (
          <Text size="S" color="TEXT_GREY">
            ログインすると、インターネット上の価格分布を確認できます。
          </Text>
        )}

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
          {isOwner && !isSold && (
            <Button variant="secondary" loading={isCancelling} onClick={() => void handleCancel()}>
              出品を取り消す
            </Button>
          )}
        </Cluster>
        {cancelError && (
          <ResponseMessage status="error" role="alert">
            {cancelError}
          </ResponseMessage>
        )}
      </Stack>
    </div>
  );
};

export default ProductDetail;
