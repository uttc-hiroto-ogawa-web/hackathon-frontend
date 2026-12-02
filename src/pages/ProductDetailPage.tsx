import { FC, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSetAtom } from "jotai";
import { Stack, Text } from "smarthr-ui";
import { recordProductView } from "../api/rankingApi";
import { isAdminUser } from "../utils/role";
import { useProductDetail } from "../hooks/useProducts";
import { currentProductIdAtom } from "../store/productAtoms";
import { useAuth } from "../hooks/useAuth";
import { ProductDetail } from "../components/product/ProductDetail";
import { QuestionAssistant } from "../components/ai/QuestionAssistant";
import { Loading } from "../components/common/Loading";
import { t } from "../i18n/t";

export const ProductDetailPage: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const id = Number(productId);
  const validId = Number.isInteger(id) && id > 0 ? id : undefined;
  const { currentUser } = useAuth();
  const setCurrentProductId = useSetAtom(currentProductIdAtom);
  const { product, isLoading, notFound } = useProductDetail(validId);

  useEffect(() => {
    setCurrentProductId(validId ?? null);
    return () => setCurrentProductId(null);
  }, [validId, setCurrentProductId]);

  // 商品ページを開いたことを記録する(アクセス数ランキング用)。ログイン中で、出品者本人でないときだけ。
  // 失敗しても画面には影響させない。同じ人が同じ日に何度開いても、サーバー側で1件に数える。
  // 管理者(管理運用者・管理閲覧者)の閲覧は数えない(サーバーでも、権限を確認して数えない)。
  const viewerId = currentUser?.id;
  const viewerIsAdmin = isAdminUser(currentUser);
  const sellerId = product?.seller_id;
  useEffect(() => {
    if (!validId || viewerId === undefined || sellerId === undefined || viewerId === sellerId || viewerIsAdmin) return;
    recordProductView(validId).catch(() => undefined);
  }, [validId, viewerId, sellerId, viewerIsAdmin]);

  if (!validId || notFound) {
    return <Text>{t("商品が見つかりませんでした。")}</Text>;
  }
  if (!product) {
    return isLoading ? <Loading /> : null;
  }

  return (
    <Stack gap={2}>
      <ProductDetail product={product} />
      {currentUser && <QuestionAssistant />}
    </Stack>
  );
};

export default ProductDetailPage;
