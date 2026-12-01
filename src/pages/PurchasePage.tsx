import { FC } from "react";
import { Link, useParams } from "react-router-dom";
import { Stack, Text } from "smarthr-ui";
import { useProductDetail } from "../hooks/useProducts";
import { PurchaseForm } from "../components/purchase/PurchaseForm";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { t } from "../i18n/t";

export const PurchasePage: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const id = Number(productId);
  const validId = Number.isInteger(id) && id > 0 ? id : undefined;
  const { product, isLoading, notFound } = useProductDetail(validId);

  if (!validId || notFound) return <Text>{t("商品が見つかりませんでした。")}</Text>;
  if (!product) return isLoading ? <Loading /> : null;

  return (
    <Stack gap={1.5} className="narrow-page">
      <ScreenTitle>{t("購入手続き")}</ScreenTitle>
      {product.status === "sold" ? (
        <Text>{t("この商品は売り切れです。")}<Link to="/products">{t("商品一覧へ戻る")}</Link>
        </Text>
      ) : (
        <PurchaseForm product={product} />
      )}
    </Stack>
  );
};

export default PurchasePage;
