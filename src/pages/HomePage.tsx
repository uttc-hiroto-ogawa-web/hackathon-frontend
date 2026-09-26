import { FC } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Heading, Stack, Text } from "smarthr-ui";
import { ProductList } from "../components/product/ProductList";
import { useProductQuery } from "../hooks/useProducts";
import { useAuth } from "../hooks/useAuth";

export const HomePage: FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // 取得条件をグローバルなフィルタに反映し、新着商品を取得する
  useProductQuery({ pageSize: 8 });

  return (
    <Stack gap={2} className="home-page">
      <Stack gap={0.5} className="home-page__hero">
        <Heading className="screenTitle">次世代フリマアプリへようこそ</Heading>
        <Text>AIがあなたの出品と買い物をサポートします。</Text>
        {!currentUser && (
          <Stack align="center">
            <Button
              variant="primary"
              onClick={() => navigate("/signup")}
              style={{ width: "60%" }}
            >
              今すぐはじめる
            </Button>
          </Stack>
        )}
      </Stack>
      <Heading type="blockTitle">新着商品</Heading>
      <ProductList />
    </Stack>
  );
};

export default HomePage;
