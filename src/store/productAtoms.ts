import { atom } from 'jotai';
import type { Product, ProductCategory, ProductCondition } from '../types/product';

export type ProductFilter = {
  keyword: string;
  category?: ProductCategory;
  sellerId?: string;
  likedOnly: boolean;
  page: number;
  pageSize: number;
};

export const defaultProductFilter: ProductFilter = {
  keyword: '',
  category: undefined,
  sellerId: undefined,
  likedOnly: false,
  page: 1,
  pageSize: 8,
};

/**
 * 取得済みの商品を id をキーに正規化して保持するグローバルキャッシュ。
 * 一覧・詳細・マイページなど、どの画面で取得した商品もここに集約することで、
 * コンポーネント間でpropsを介さずに同じ商品データを参照できる。
 */
export const productEntitiesAtom = atom<Record<string, Product>>({});

// ブラウズ用（トップページ・商品一覧ページ）の一覧状態
export const productFilterAtom = atom<ProductFilter>(defaultProductFilter);
export const browseProductIdsAtom = atom<string[]>([]);
export const browseTotalPagesAtom = atom<number>(1);
export const browseLoadingAtom = atom<boolean>(false);

// マイページ用（出品した商品・いいねした商品）の一覧状態
export const myListedProductIdsAtom = atom<string[]>([]);
export const myListedLoadingAtom = atom<boolean>(false);
export const myLikedProductIdsAtom = atom<string[]>([]);
export const myLikedLoadingAtom = atom<boolean>(false);

// ログインユーザーがいいねした商品ID一覧（商品カードのハート表示に利用）
export const likedProductIdsAtom = atom<Set<string>>(new Set<string>());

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
  title: '',
  price: '',
  category: 'OTHER',
  condition: 'GOOD',
  description: '',
  image: null,
  imagePreview: null,
};

// 出品フォームの入力内容をグローバルに保持する（フォームとAI生成コンポーネント間でpropsを使わない）
export const productFormAtom = atom<ProductFormState>(initialProductFormState);
export const productSubmittingAtom = atom<boolean>(false);
export const productFormErrorAtom = atom<string | null>(null);
export const createdProductAtom = atom<Product | null>(null);

// 現在表示中の商品ID（商品詳細ページとAI質問応答コンポーネントで共有する）
export const currentProductIdAtom = atom<string | null>(null);
