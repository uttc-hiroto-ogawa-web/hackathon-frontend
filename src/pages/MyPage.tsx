import { FC, useState } from "react";
import { Button, Cluster, Stack, Text } from "smarthr-ui";
import { useAuth } from "../hooks/useAuth";
import { useMyProducts } from "../hooks/useProducts";
import { ProductCard } from "../components/product/ProductCard";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { decodeEscaped } from "../utils/format";

type Tab = "listed" | "liked" | "purchased";

const TABS: { id: Tab; label: string }[] = [
  { id: "listed", label: "出品した商品" },
  { id: "liked", label: "いいねした商品" },
  { id: "purchased", label: "購入した商品" },
];

export const MyPage: FC = () => {
  const { currentUser } = useAuth();
  const { isLoading, listedProducts, likedProducts, purchasedProducts } = useMyProducts();
  const [tab, setTab] = useState<Tab>("listed");

  const items =
    tab === "listed" ? listedProducts : tab === "liked" ? likedProducts : purchasedProducts;

  return (
    <Stack gap={1.5}>
      <ScreenTitle>マイページ</ScreenTitle>
      {currentUser && (
        <Text>
          {decodeEscaped(currentUser.name)}（@{currentUser.username}）
        </Text>
      )}
      <Cluster gap={0.5} role="tablist">
        {TABS.map((t) => (
          <Button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            variant={tab === t.id ? "primary" : "secondary"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </Cluster>
      {isLoading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Text color="TEXT_GREY">該当する商品はありません。</Text>
      ) : (
        <div className="product-grid">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </Stack>
  );
};

export default MyPage;
