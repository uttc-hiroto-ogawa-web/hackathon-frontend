import { FC } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useProductQuery } from "../hooks/useProducts";
import { ProductList } from "../components/product/ProductList";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { useAuth } from "../hooks/useAuth";
import { isAdminUser } from "../utils/role";
import { t } from "../i18n/t";

const HOME_OPTIONS = { pageSize: 8 };

export const HomePage: FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  useProductQuery(HOME_OPTIONS);

  return (
    <Stack gap={2}>
      <ScreenTitle>{t("次世代フリマへようこそ")}</ScreenTitle>
      <Text>{t("不要なものを出品して、欲しいものを見つけよう。AIが出品をサポートします。")}</Text>
      <Cluster gap={1}>
        <Button variant="primary" onClick={() => navigate("/products")}>{t("商品を探す")}</Button>
        {!isAdminUser(currentUser) && <Button onClick={() => navigate("/sell")}>{t("出品する")}</Button>}
      </Cluster>
      <h2 className="section-title">{t("新着商品")}</h2>
      <ProductList />
    </Stack>
  );
};

export default HomePage;
