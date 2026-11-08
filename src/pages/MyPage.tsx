import { FC, useEffect, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAtom } from "jotai";
import { useAuth } from "../hooks/useAuth";
import { useMyProducts } from "../hooks/useProducts";
import { useNotifications } from "../hooks/useNotifications";
import { fetchMySales, markSalesSeen } from "../api/activityApi";
import { mySalesAtom } from "../store/activityAtoms";
import { ProductCard } from "../components/product/ProductCard";
import { ProfileCard } from "../components/mypage/ProfileCard";
import { DeleteAccountSection } from "../components/mypage/DeleteAccountSection";
import { SalesList } from "../components/mypage/SalesList";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { decodeEscaped } from "../utils/format";

type Tab = "listed" | "sold" | "liked" | "purchased";

export const MyPage: FC = () => {
  const { currentUser } = useAuth();
  const { isLoading, listedProducts, likedProducts, purchasedProducts, cancelListing } = useMyProducts();
  const { notifications, clearNewSales } = useNotifications();
  const [sales, setSales] = useAtom(mySalesAtom);
  const [tab, setTab] = useState<Tab>("listed");
  const [cancelMessage, setCancelMessage] = useState<{ status: "success" | "error"; text: string } | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  // このページを開く前に、未確認の売却があったか(タブに「新着」を出すため。開いた直後にサーバー側は確認済みになる)
  const [hadNewSales, setHadNewSales] = useState(false);

  // 売れた商品を取得し、取得できたら「確認済み」にしてヘッダーのマークを消す
  useEffect(() => {
    if (!currentUser) return;
    let isMounted = true;
    fetchMySales()
      .then(async (items) => {
        if (!isMounted) return;
        setSales(items);
        setHadNewSales(items.some((sale) => sale.is_new));
        await markSalesSeen();
        if (isMounted) clearNewSales();
      })
      .catch((error) => console.error("売れた商品の取得に失敗しました", error));
    return () => {
      isMounted = false;
    };
    // currentUser.id が変わったときだけ取り直す
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  const handleCancel = async (productId: number, title: string) => {
    if (!window.confirm(`「${decodeEscaped(title)}」の出品を取り消します。この操作は元に戻せません。よろしいですか?`)) {
      return;
    }
    setCancellingId(productId);
    setCancelMessage(null);
    const result = await cancelListing(productId);
    setCancellingId(null);
    setCancelMessage(
      result.ok
        ? { status: "success", text: "出品を取り消しました。" }
        : { status: "error", text: result.message },
    );
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "listed", label: "出品した商品" },
    { id: "sold", label: `売れた商品${hadNewSales || notifications.new_sales > 0 ? "（新着あり）" : ""}` },
    { id: "liked", label: "いいねした商品" },
    { id: "purchased", label: "購入した商品" },
  ];

  const items = tab === "listed" ? listedProducts : tab === "liked" ? likedProducts : purchasedProducts;

  return (
    <Stack gap={1.5}>
      <ScreenTitle>マイページ</ScreenTitle>
      <ProfileCard />
      <Cluster gap={0.5} role="tablist">
        {tabs.map((t) => (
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

      {cancelMessage && (
        <ResponseMessage status={cancelMessage.status} role={cancelMessage.status === "error" ? "alert" : "status"}>
          {cancelMessage.text}
        </ResponseMessage>
      )}

      {tab === "sold" ? (
        <SalesList sales={sales} />
      ) : isLoading ? (
        <Loading />
      ) : items.length === 0 ? (
        <Text color="TEXT_GREY">該当する商品はありません。</Text>
      ) : (
        <div className="product-grid">
          {items.map((product) => (
            <Stack key={product.id} gap={0.5}>
              <ProductCard product={product} />
              {tab === "listed" && product.status !== "sold" && (
                <Button
                  size="S"
                  variant="secondary"
                  loading={cancellingId === product.id}
                  disabled={cancellingId !== null}
                  onClick={() => void handleCancel(product.id, product.title)}
                >
                  出品を取り消す
                </Button>
              )}
            </Stack>
          ))}
        </div>
      )}

      <DeleteAccountSection hasActiveListings={listedProducts.some((p) => p.status !== "sold")} />
    </Stack>
  );
};

export default MyPage;
