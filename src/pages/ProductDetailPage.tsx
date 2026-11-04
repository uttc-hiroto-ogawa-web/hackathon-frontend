import { FC, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useSetAtom } from "jotai";
import { Stack, Text } from "smarthr-ui";
import { useProductDetail } from "../hooks/useProducts";
import { currentProductIdAtom } from "../store/productAtoms";
import { useAuth } from "../hooks/useAuth";
import { ProductDetail } from "../components/product/ProductDetail";
import { QuestionAssistant } from "../components/ai/QuestionAssistant";
import { Loading } from "../components/common/Loading";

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

  if (!validId || notFound) {
    return <Text>商品が見つかりませんでした。</Text>;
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
