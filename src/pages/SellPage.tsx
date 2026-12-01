import { FC } from "react";
import { Stack } from "smarthr-ui";
import { ProductForm } from "../components/product/ProductForm";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { t } from "../i18n/t";

export const SellPage: FC = () => (
  <Stack gap={1.5} className="narrow-page">
    <ScreenTitle>{t("商品を出品する")}</ScreenTitle>
    <ProductForm />
  </Stack>
);

export default SellPage;
