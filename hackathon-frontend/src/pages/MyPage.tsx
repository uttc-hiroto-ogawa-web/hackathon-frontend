import { FC } from "react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Base, Heading, Stack, TabBar, TabItem, Text } from "smarthr-ui";
import { ProductCard } from "../components/product/ProductCard";
import { Loading } from "../components/common/Loading";
import { useAuth } from "../hooks/useAuth";
import { useProducts } from "../hooks/useProducts";

export const MyPage: FC = () => {
  const [selectedTab, setSelectedTab] = useState<"listed" | "liked">("listed");
  const { currentUser } = useAuth();
  const {
    products: listedProducts,
    isLoading: isListedLoading,
    likedProductIds,
    toggleLike,
  } = useProducts({ pageSize: 20, sellerId: currentUser?.id });
  const { products: likedProducts, isLoading: isLikedLoading } = useProducts({
    pageSize: 20,
    likedOnly: true,
  });

  if (!currentUser) {
    return <Loading />;
  }

  return (
    <Stack gap={1.5} className="my-page">
      <Heading className="screenTitle">マイページ</Heading>
      <Base padding={1}>
        <Stack gap={0.25}>
          <Text weight="bold">{currentUser.displayName}</Text>
          <Text size="S" color="TEXT_GREY">
            {currentUser.email}
          </Text>
        </Stack>
      </Base>

      <TabBar>
        <TabItem
          id="listed"
          onClick={() => setSelectedTab("listed")}
          selected={selectedTab === "listed"}
        >
          出品した商品
        </TabItem>

        <TabItem
          id="liked"
          onClick={() => setSelectedTab("liked")}
          selected={selectedTab === "liked"}
        >
          いいねした商品
        </TabItem>
      </TabBar>

      {selectedTab === "listed" && (
        <div id="listed-panel" role="tabpanel" aria-labelledby="listed">
          {isListedLoading ? (
            <Loading />
          ) : listedProducts.length === 0 ? (
            <Text color="TEXT_GREY">
              まだ商品を出品していません。
              <Link to="/sell">出品してみましょう。</Link>
            </Text>
          ) : (
            <Stack gap={1}>
              {listedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isLiked={likedProductIds.has(product.id)}
                  onToggleLike={toggleLike}
                />
              ))}
            </Stack>
          )}
        </div>
      )}

      {selectedTab === "liked" && (
        <div id="liked-panel" role="tabpanel" aria-labelledby="liked" hidden>
          {isLikedLoading ? (
            <Loading />
          ) : likedProducts.length === 0 ? (
            <Text color="TEXT_GREY">いいねした商品はまだありません。</Text>
          ) : (
            <Stack gap={1}>
              {likedProducts.map((product) => (
                <ProductCard key={product.id} product={product} isLiked />
              ))}
            </Stack>
          )}
        </div>
      )}
    </Stack>
  );
};

export default MyPage;
