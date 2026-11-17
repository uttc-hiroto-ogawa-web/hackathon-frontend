import { FC, useState } from "react";
import { Button, Cluster, ResponseMessage, Stack, Text } from "smarthr-ui";
import { getApiErrorMessage } from "../../api/client";
import type { PriceAnalysis, PriceDistributionData, PriceSourceResult } from "../../types/price";
import { formatPrice } from "../../utils/format";

const STATUS_TEXT: Record<string, string> = {
  not_configured: "このサイトは未設定のため、調べていません。",
  error: "取得できませんでした。",
  no_match: "画像が一致する商品が見つかりませんでした。",
};

const Histogram: FC<{ data: PriceDistributionData }> = ({ data }) => {
  const maxCount = Math.max(...data.bins.map((b) => b.count), 1);
  const { stats } = data;
  return (
    <Stack gap={0.5}>
      <Text size="S" color="TEXT_GREY">
        {stats.count}件 / 最安 {formatPrice(stats.min)} ・ 中央値 {formatPrice(stats.median)} ・ 最高{" "}
        {formatPrice(stats.max)}(中央50%: {formatPrice(stats.p25)}〜{formatPrice(stats.p75)})
      </Text>
      <div className="price-hist" role="img" aria-label="価格帯ごとの件数">
        {data.bins.map((bin) => (
          <div key={`${bin.from}-${bin.to}`} className="price-hist__col">
            <div
              className="price-hist__bar"
              style={{ height: `${Math.round((bin.count / maxCount) * 100)}%` }}
              title={`${formatPrice(bin.from)}〜${formatPrice(bin.to)}: ${bin.count}件`}
            />
            <span className="price-hist__label">{bin.from.toLocaleString("ja-JP")}</span>
          </div>
        ))}
      </div>
    </Stack>
  );
};

const SourceBlock: FC<{ source: PriceSourceResult }> = ({ source }) => (
  <Stack gap={0.5}>
    <Text weight="bold">
      {source.label}
      <Text as="span" size="S" color="TEXT_GREY">
        {" "}
        (上位{source.searched}件のうち、画像が一致: {source.matched}件)
      </Text>
    </Text>
    {source.distribution ? (
      <Histogram data={source.distribution} />
    ) : (
      <Text size="S" color="TEXT_GREY">
        {STATUS_TEXT[source.status] ?? ""}
      </Text>
    )}
  </Stack>
);

type Props = {
  /** 価格分布を取得する(出品前・商品詳細で取得元が違うため呼び出し側が渡す) */
  load: () => Promise<PriceAnalysis>;
  buttonLabel: string;
  disabled?: boolean;
  /** disabled のときに理由を表示する */
  disabledReason?: string;
};

export const PriceDistribution: FC<Props> = ({ load, buttonLabel, disabled, disabledReason }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PriceAnalysis | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      setAnalysis(await load());
    } catch (e) {
      console.error(e);
      setAnalysis(null);
      setError(getApiErrorMessage(e, "価格分布を作成できませんでした。時間をおいて再度お試しください。"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Stack gap={0.75}>
      <Cluster gap={0.75} align="center">
        <Button type="button" loading={loading} disabled={disabled} onClick={() => void handleClick()}>
          {buttonLabel}
        </Button>
        {disabled && disabledReason && (
          <Text size="S" color="TEXT_GREY">
            {disabledReason}
          </Text>
        )}
      </Cluster>
      {loading && (
        <Text size="S" color="TEXT_GREY">
          各サイトの検索結果と画像を照合しています。1分ほどかかることがあります…
        </Text>
      )}
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {analysis && (
        <Stack gap={1}>
          <Text weight="bold">インターネット上の価格分布(通販サイト)</Text>
          {analysis.combined ? (
            <>
              <Text size="S">全サイト合計</Text>
              <Histogram data={analysis.combined} />
            </>
          ) : (
            <Text size="S" color="TEXT_GREY">
              同じ商品と確認できた価格が見つかりませんでした。
            </Text>
          )}
          {analysis.sources.map((s) => (
            <SourceBlock key={s.source} source={s} />
          ))}
          <Text size="S" color="TEXT_GREY">
            各サイトの検索結果の上位100件のうち、商品画像が出品商品と同じとAIが判断したものだけを集計しています(新品・通販サイトの価格で、中古の相場とは異なる場合があります)。
            フリマサイトとAmazonは、公式の商品検索APIが無いため対象外です。AIの判定は誤ることがあります。
          </Text>
          <Text size="XS" color="TEXT_GREY">
            <a href="https://webservice.rakuten.co.jp/" target="_blank" rel="noopener noreferrer">
              Supported by Rakuten Developers
            </a>
            {" / "}
            <a href="https://developer.yahoo.co.jp/sitemap/" target="_blank" rel="noopener noreferrer">
              Webサービス by Yahoo! JAPAN
            </a>
          </Text>
        </Stack>
      )}
    </Stack>
  );
};

export default PriceDistribution;
