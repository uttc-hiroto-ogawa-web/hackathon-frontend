import { FC, useEffect, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { fetchRanking } from "../api/rankingApi";
import { getApiErrorMessage } from "../api/client";
import { ProductCard } from "../components/product/ProductCard";
import { Loading } from "../components/common/Loading";
import { ScreenTitle } from "../components/common/ScreenTitle";
import { RANKING_TABS, type RankingItem, type RankingType } from "../types/ranking";

/**
 * 人気ランキング(上位30件)。未ログインでも見られる。
 * 同じURL(/rankings)の中で、マイページの一覧と同じタブ切り替えで「アクセス数」と「いいね数」を行き来する(既定はアクセス数)。
 */
export const RankingPage: FC = () => {
  const [tab, setTab] = useState<RankingType>("views");
  const [items, setItems] = useState<RankingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const unit = RANKING_TABS.find((t) => t.id === tab)?.unit ?? "";

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);
    fetchRanking(tab)
      .then((result) => {
        if (isMounted) setItems(result);
      })
      .catch((e) => {
        console.error("ランキングの取得に失敗しました", e);
        if (isMounted) {
          setItems([]);
          setError(getApiErrorMessage(e, "ランキングを取得できませんでした。時間をおいて再度お試しください。"));
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [tab]);

  return (
    <Stack gap={1.5}>
      <ScreenTitle>人気ランキング</ScreenTitle>
      <Cluster gap={0.5} role="tablist">
        {RANKING_TABS.map((t) => (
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
      <Text size="S" color="TEXT_GREY">
        販売中の商品の上位30件です。出品者本人の操作は数えません。
      </Text>

      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {isLoading ? (
        <Loading />
      ) : items.length === 0 && !error ? (
        <Text>まだランキングに載る商品がありません。</Text>
      ) : (
        <ol className="ranking-list">
          {items.map((item) => (
            <li key={item.product.id} className="ranking-item">
              <span className={`ranking-item__rank${item.rank <= 3 ? " ranking-item__rank--top" : ""}`}>
                {item.rank}位
              </span>
              <div className="ranking-item__card">
                <ProductCard product={item.product} showListedAt />
                <Text size="S" color="TEXT_GREY">
                  {item.count} {unit}
                </Text>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Stack>
  );
};

export default RankingPage;
