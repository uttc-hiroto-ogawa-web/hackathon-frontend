import { FC, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Stack, Text } from "smarthr-ui";
import { fetchPublicProfile } from "../api/userApi";
import { fetchSellerProducts } from "../api/productApi";
import { Avatar } from "../components/common/Avatar";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { ProductCard } from "../components/product/ProductCard";
import { SearchableList } from "../components/search/SearchableList";
import type { PublicUser } from "../types/user";
import type { Product } from "../types/product";
import { decodeEscaped } from "../utils/format";
import { t } from "../i18n/t";

/**
 * 出品者の情報ページ(誰でも見られる)。
 * 他のユーザーに公開するのは、ユーザー名・プロフィール画像・現在出品している商品の一覧だけ(住所・年齢・メールなどは含まれない)。
 * 出品中の商品は、トップと同じ検索機能で探せる。
 */
export const SellerPage: FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const id = Number(userId);
  const validId = Number.isInteger(id) && id > 0 ? id : undefined;
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!validId) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }
    let isMounted = true;
    setIsLoading(true);
    setNotFound(false);
    fetchPublicProfile(validId)
      .then((p) => isMounted && setProfile(p))
      .catch(() => isMounted && setNotFound(true))
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [validId]);

  if (isLoading) return <Loading />;
  if (!validId || notFound || !profile) return <Text>{t("ユーザーが見つかりませんでした。")}</Text>;

  return (
    <Stack gap={1.5}>
      <ScreenTitle>{t("出品者の情報")}</ScreenTitle>
      <div className="seller-header">
        <Avatar url={profile.avatar_url} name={profile.username} size={72} />
        <Stack gap={0.25}>
          <Text size="L" weight="bold">
            {decodeEscaped(profile.username)}
          </Text>
          {profile.is_deleted && (
            <Text size="S" color="TEXT_GREY">{t("退会済みのユーザーです")}</Text>
          )}
        </Stack>
      </div>
      <h2 className="section-title">{t("現在出品している商品")}</h2>
      <SearchableList<Product>
        fetchPage={(query) => fetchSellerProducts(validId, query)}
        emptyText={t("現在出品している商品はありません。")}
        renderItems={(items) => (
          <div className="product-grid">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} showListedAt />
            ))}
          </div>
        )}
      />
    </Stack>
  );
};

export default SellerPage;
