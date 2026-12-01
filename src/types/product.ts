import type { PublicUser } from "./user";
import { t } from "../i18n/t";

// 値はバックエンド(usecase/product_usecase.go)の許可リストと一致させる
export const CATEGORY_OPTIONS = [
  { value: "fashion", label: "ファッション" },
  { value: "electronics", label: "家電・スマホ" },
  { value: "book", label: "本・雑誌" },
  { value: "hobby", label: "ホビー・グッズ" },
  { value: "other", label: "その他" },
] as const;

export const CONDITION_OPTIONS = [
  { value: "new", label: "新品・未使用" },
  { value: "like_new", label: "未使用に近い" },
  { value: "good", label: "目立った傷や汚れなし" },
  { value: "fair", label: "やや傷や汚れあり" },
  { value: "poor", label: "状態が悪い" },
] as const;

export type ProductCategory = (typeof CATEGORY_OPTIONS)[number]["value"];
export type ProductCondition = (typeof CONDITION_OPTIONS)[number]["value"];
export type ProductStatus = "on_sale" | "sold" | "hidden";

/** カテゴリ・商品の状態の表示名(いまの表示言語)。定義(CATEGORY_OPTIONS など)の label は日本語の原文。 */
export const categoryLabel = (value: string): string => {
  const found = CATEGORY_OPTIONS.find((o) => o.value === value);
  return found ? t(found.label) : value;
};

export const conditionLabel = (value: string): string => {
  const found = CONDITION_OPTIONS.find((o) => o.value === value);
  return found ? t(found.label) : value;
};

export type Product = {
  id: number;
  seller_id: number;
  seller?: PublicUser;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  status: ProductStatus;
  /** "/api/products/:id/image" のような相対パス。表示には resolveImageUrl を通す */
  image_url: string;
  is_flagged: boolean;
  /** AIで10秒に短縮した商品動画があるか。動画は商品詳細ページだけが読み込む */
  has_video?: boolean;
  like_count: number;
  created_at: string;
};

export type CreateProductPayload = {
  title: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  description: string;
  image: File | null;
  /** AIで短縮した動画の下書きID(任意) */
  videoDraftId?: string | null;
};

export type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
};
