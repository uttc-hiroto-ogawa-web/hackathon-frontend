import { atom } from "jotai";
import type {
  Product,
  ProductCategory,
  ProductCondition,
} from "../types/product";
import { defaultSearchParams, type ProductSearchParams } from "../types/search";
import type { Purchase } from "../types/purchase";

export type ProductFilter = {
  /** キーワード・除外キーワード・カテゴリ・価格/日時/状態の絞り込み・並べ替え */
  search: ProductSearchParams;
  page: number;
  pageSize: number;
};

export const defaultProductFilter: ProductFilter = {
  search: defaultSearchParams,
  page: 1,
  pageSize: 8,
};

/**
 * 取得済みの商品を id をキーに正規化して保持するグローバルキャッシュ。
 * 一覧・詳細・マイページなど、どの画面で取得した商品もここに集約することで、
 * コンポーネント間でpropsを介さずに同じ商品データを参照できる。
 */
export const productEntitiesAtom = atom<Record<number, Product>>({});

// ブラウズ用(トップページ・商品一覧ページ)の一覧状態
export const productFilterAtom = atom<ProductFilter>(defaultProductFilter);
export const browseProductIdsAtom = atom<number[]>([]);
export const browseTotalCountAtom = atom<number>(0);
export const browseLoadingAtom = atom<boolean>(false);

// マイページ用の一覧状態
export const myListedProductIdsAtom = atom<number[]>([]);
export const myLikedProductIdsAtom = atom<number[]>([]);
export const myPurchasesAtom = atom<Purchase[]>([]);
export const myPageLoadingAtom = atom<boolean>(false);

// ログインユーザーがいいねした商品ID一覧(商品カードのハート表示に利用)
export const likedProductIdsAtom = atom<Set<number>>(new Set<number>());

export type ProductFormState = {
  title: string;
  price: string;
  category: ProductCategory;
  condition: ProductCondition;
  description: string;
  image: File | null;
  imagePreview: string | null;
  /** 商品動画(任意)。元の動画はブラウザのメモリにだけあり、AIへの依頼のたびに送る(サーバーには保存されない) */
  video: File | null;
  /** AI短縮の作業ID。このフォームでの依頼回数(最初の1回+追加2回)をサーバーが数えるために保持する */
  videoDraftId: string | null;
  /** 短縮後の動画のプレビューURL(BlobのURL)。値があれば、短縮済みの動画を商品に付けて出品できる */
  videoClipUrl: string | null;
  /** AIへの依頼の残り回数。null は未依頼 */
  videoAttemptsLeft: number | null;
};

export const initialProductFormState: ProductFormState = {
  title: "",
  price: "",
  category: "other",
  condition: "good",
  description: "",
  image: null,
  imagePreview: null,
  video: null,
  videoDraftId: null,
  videoClipUrl: null,
  videoAttemptsLeft: null,
};

// 出品フォームの入力内容をグローバルに保持する(フォームとAI生成コンポーネント間でpropsを使わない)
export const productFormAtom = atom<ProductFormState>(initialProductFormState);
export const productSubmittingAtom = atom<boolean>(false);
export const productFormErrorAtom = atom<string | null>(null);

// 現在表示中の商品ID(商品詳細ページとAI質問応答コンポーネントで共有する)
export const currentProductIdAtom = atom<number | null>(null);
