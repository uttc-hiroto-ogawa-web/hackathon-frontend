import { atom } from "jotai";
import type {
  Product,
  ProductCategory,
  ProductCondition,
} from "../types/product";
import type { Purchase } from "../types/purchase";

export type ProductFilter = {
  keyword: string;
  category?: ProductCategory;
  page: number;
  pageSize: number;
};

export const defaultProductFilter: ProductFilter = {
  keyword: "",
  category: undefined,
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
};

export const initialProductFormState: ProductFormState = {
  title: "",
  price: "",
  category: "other",
  condition: "good",
  description: "",
  image: null,
  imagePreview: null,
};

// 出品フォームの入力内容をグローバルに保持する(フォームとAI生成コンポーネント間でpropsを使わない)
export const productFormAtom = atom<ProductFormState>(initialProductFormState);
export const productSubmittingAtom = atom<boolean>(false);
export const productFormErrorAtom = atom<string | null>(null);

// 現在表示中の商品ID(商品詳細ページとAI質問応答コンポーネントで共有する)
export const currentProductIdAtom = atom<number | null>(null);
