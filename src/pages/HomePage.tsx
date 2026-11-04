import { FC } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useProductQuery } from "../hooks/useProducts";
import { ProductList } from "../components/product/ProductList";
import { ScreenTitle } from "../components/common/ScreenTitle";

const HOME_OPTIONS = { pageSize: 8 };

export const HomePage: FC = () => {
  const navigate = useNavigate();
  useProductQuery(HOME_OPTIONS);

  return (
    <Stack gap={2}>
      <ScreenTitle>次世代フリマへようこそ</ScreenTitle>
      <Text>不要なものを出品して、欲しいものを見つけよう。AIが出品をサポートします。</Text>
      <Cluster gap={1}>
        <Button variant="primary" onClick={() => navigate("/products")}>
          商品を探す
        </Button>
        <Button onClick={() => navigate("/sell")}>出品する</Button>
      </Cluster>
      <h2 className="section-title">新着商品</h2>
      <ProductList />
    </Stack>
  );
};

export default HomePage;
