import { FC, ReactElement, useEffect, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack } from "smarthr-ui";
import { useAtom } from "jotai";
import { useAuth } from "../hooks/useAuth";
import { useMyProducts } from "../hooks/useProducts";
import { useNotifications } from "../hooks/useNotifications";
import { fetchMySales, fetchMySalesPage, markSalesSeen } from "../api/activityApi";
import { fetchMyLikedProducts, fetchMyProducts } from "../api/productApi";
import { fetchMyPurchases } from "../api/purchaseApi";
import { SearchableList } from "../components/search/SearchableList";
import type { PageFetcher } from "../types/search";
import type { Product } from "../types/product";
import type { Sale } from "../types/activity";
import { mySalesAtom } from "../store/activityAtoms";
import { ProductCard } from "../components/product/ProductCard";
import { ProfileCard } from "../components/mypage/ProfileCard";
import { DeleteAccountSection } from "../components/mypage/DeleteAccountSection";
import { SalesList } from "../components/mypage/SalesList";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { decodeEscaped } from "../utils/format";
import { isAdminUser } from "../utils/role";
import { t, userString } from "../i18n/t";

type Tab = "listed" | "sold" | "liked" | "purchased";

export const MyPage: FC = () => {
  const { currentUser } = useAuth();
  // 出品中の商品の有無(退会の可否の判断)と、出品の取り消しに使う。各タブの一覧は、検索条件つきで別に取得する
  const { listedProducts, cancelListing } = useMyProducts();
  const { notifications, clearNewSales } = useNotifications();
  const [, setSales] = useAtom(mySalesAtom);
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

  const handleCancel = async (productId: number, title: string, reload: () => Promise<void>) => {
    if (!window.confirm(t("「{p0}」の出品を取り消します。この操作は元に戻せません。よろしいですか?", userString(decodeEscaped(title))))) {
      return;
    }
    setCancellingId(productId);
    setCancelMessage(null);
    const result = await cancelListing(productId);
    setCancellingId(null);
    setCancelMessage(
      result.ok
        ? { status: "success", text: t("出品を取り消しました。") }
        : { status: "error", text: result.message },
    );
    if (result.ok) await reload();
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: "listed", label: t("出品した商品") },
    { id: "sold", label: t("売れた商品{p0}", hadNewSales || notifications.new_sales > 0 ? t("（新着あり）") : "") },
    { id: "liked", label: t("いいねした商品") },
    { id: "purchased", label: t("購入した商品") },
  ];

  // 各タブの1ページ分の取得(検索条件はSearchableListが付ける)
  const fetchListed: PageFetcher<Product> = (query) => fetchMyProducts(query);
  const fetchLiked: PageFetcher<Product> = (query) => fetchMyLikedProducts(query);
  const fetchPurchased: PageFetcher<Product> = async (query) => {
    const result = await fetchMyPurchases(query);
    return {
      items: result.items.map((purchase) => purchase.product).filter((p): p is Product => Boolean(p)),
      total: result.total,
    };
  };
  const fetchSold: PageFetcher<Sale> = (query) => fetchMySalesPage(query);

  const productGrid = (items: Product[], extra?: (product: Product) => ReactElement | null) => (
    <div className="product-grid">
      {items.map((product) => (
        <Stack key={product.id} gap={0.5}>
          <ProductCard product={product} showListedAt />
          {extra?.(product)}
        </Stack>
      ))}
    </div>
  );

  return (
    <Stack gap={1.5}>
      <ScreenTitle>{t("マイページ")}</ScreenTitle>
      <ProfileCard />
      <Cluster gap={0.5} role="tablist">
        {tabs.map((item) => (
          <Button
            key={item.id}
            role="tab"
            aria-selected={tab === item.id}
            variant={tab === item.id ? "primary" : "secondary"}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </Cluster>

      {cancelMessage && (
        <ResponseMessage status={cancelMessage.status} role={cancelMessage.status === "error" ? "alert" : "status"}>
          {cancelMessage.text}
        </ResponseMessage>
      )}

      {/* タブごとに検索フォームと結果を持つ(key でタブ切り替え時に検索条件をリセットする) */}
      {tab === "sold" && (
        <SearchableList<Sale>
          key="sold"
          fetchPage={fetchSold}
          emptyText={t("該当する売れた商品はありません。")}
          renderItems={(items) => <SalesList sales={items} />}
        />
      )}
      {tab === "listed" && (
        <SearchableList<Product>
          key="listed"
          fetchPage={fetchListed}
          renderItems={(items, reload) =>
            productGrid(items, (product) =>
              product.status !== "sold" ? (
                <Button
                  size="S"
                  variant="secondary"
                  loading={cancellingId === product.id}
                  disabled={cancellingId !== null}
                  onClick={() => void handleCancel(product.id, product.title, reload)}
                >{t("出品を取り消す")}</Button>
              ) : null,
            )
          }
        />
      )}
      {tab === "liked" && (
        <>
          {/* 管理者になる前のいいねは残るが、管理者は購入できない */}
          {isAdminUser(currentUser) && (
            <ResponseMessage status="info" role="status">
              {t("管理者のアカウントでは、新規購入はできません。")}
            </ResponseMessage>
          )}
          <SearchableList<Product> key="liked" fetchPage={fetchLiked} renderItems={(items) => productGrid(items)} />
        </>
      )}
      {tab === "purchased" && (
        <SearchableList<Product>
          key="purchased"
          fetchPage={fetchPurchased}
          renderItems={(items) => productGrid(items)}
        />
      )}

      <DeleteAccountSection hasActiveListings={listedProducts.some((p) => p.status !== "sold")} />
    </Stack>
  );
};

export default MyPage;
