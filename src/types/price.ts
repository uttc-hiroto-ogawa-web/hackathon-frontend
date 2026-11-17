export type PriceStats = {
  count: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
  mean: number;
};

export type PriceBin = { from: number; to: number; count: number };

export type PriceDistributionData = { stats: PriceStats; bins: PriceBin[] };

export type PriceSourceStatus = "ok" | "not_configured" | "error" | "no_match";

export type PriceSourceResult = {
  source: string;
  label: string;
  status: PriceSourceStatus;
  searched: number;
  matched: number;
  distribution?: PriceDistributionData;
};

export type PriceAnalysis = {
  query: string;
  sources: PriceSourceResult[];
  combined?: PriceDistributionData;
  analyzed_at: string;
  image_checked: boolean;
};
