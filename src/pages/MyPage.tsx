import { FC } from "react";
import { Link } from "react-router-dom";
import { atom, useAtom } from "jotai";
import { Base, Heading, Stack, TabBar, TabItem, Text } from "smarthr-ui";
import { ProductCard } from "../components/product/ProductCard";
import { Loading } from "../components/common/Loading";
import { useAuth } from "../hooks/useAuth";
import { useMyProducts } from "../hooks/useProducts";

const selectedTabAtom = atom<"listed" | "liked">("listed");

export const MyPage: FC = () => {
  const { currentUser } = useAuth();
  const { listedProducts, isListedLoading, likedProducts, isLikedLoading } =
    useMyProducts();
  const [selectedTab, setSelectedTab] = useAtom(selectedTabAtom);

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
                <ProductCard key={product.id} productId={product.id} />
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
                <ProductCard key={product.id} productId={product.id} />
              ))}
            </Stack>
          )}
        </div>
      )}
    </Stack>
  );
};

export default MyPage;
