import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  browseLoadingAtom,
  browseProductIdsAtom,
  browseTotalPagesAtom,
  createdProductAtom,
  defaultProductFilter,
  initialProductFormState,
  likedProductIdsAtom,
  myLikedLoadingAtom,
  myLikedProductIdsAtom,
  myListedLoadingAtom,
  myListedProductIdsAtom,
  productEntitiesAtom,
  productFilterAtom,
  productFormAtom,
  productFormErrorAtom,
  productSubmittingAtom,
  type ProductFilter,
} from '../store/productAtoms';
import {
  createProduct as createProductApi,
  fetchProductById,
  fetchProductLikes,
  fetchProducts,
  toggleProductLike as toggleProductLikeApi,
} from '../api/productApi';
import { useAuth } from './useAuth';
import type { Product } from '../types/product';

const mergeEntities = (
  prev: Record<string, Product>,
  items: Product[],
): Record<string, Product> => {
  const next = { ...prev };
  items.forEach((item) => {
    next[item.id] = item;
  });
  return next;
};

type ProductQueryOptions = Partial<Omit<ProductFilter, 'page'>>;

/**
 * 一覧の取得条件（キーワード・カテゴリ・出品者IDなど）をグローバルなフィルタに反映し、
 * バックエンド（Cloud Run上のGo API）から商品一覧を取得する。
 * ページコンポーネントで1回だけ呼び出すことを想定している。
 */
export const useProductQuery = (options: ProductQueryOptions = {}) => {
  const { firebaseUser } = useAuth();
  const [filter, setFilter] = useAtom(productFilterAtom);
  const setEntities = useSetAtom(productEntitiesAtom);
  const setBrowseIds = useSetAtom(browseProductIdsAtom);
  const setTotalPages = useSetAtom(browseTotalPagesAtom);
  const [isLoading, setIsLoading] = useAtom(browseLoadingAtom);
  const setLikedProductIds = useSetAtom(likedProductIdsAtom);

  useEffect(() => {
    setFilter({ ...defaultProductFilter, ...options, page: 1 });
    // options の各値が変化したときのみフィルタを更新する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    options.keyword,
    options.category,
    options.sellerId,
    options.likedOnly,
    options.pageSize,
  ]);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
      const result = await fetchProducts(filter, token);
      setEntities((prev) => mergeEntities(prev, result.items));
      setBrowseIds(result.items.map((item) => item.id));
      setTotalPages(result.totalPages);
      if (token) {
        const likedIds = await fetchProductLikes(token);
        setLikedProductIds(new Set(likedIds));
      }
    } catch (error) {
      console.error('商品の取得に失敗しました', error);
    } finally {
      setIsLoading(false);
    }
  }, [
    filter,
    firebaseUser,
    setBrowseIds,
    setEntities,
    setIsLoading,
    setLikedProductIds,
    setTotalPages,
  ]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return { isLoading, refetch: loadProducts };
};

/** ブラウズ中の商品一覧・いいね状態を参照/操作する（一覧・カードから直接利用） */
export const useProducts = () => {
  const { firebaseUser } = useAuth();
  const entities = useAtomValue(productEntitiesAtom);
  const browseIds = useAtomValue(browseProductIdsAtom);
  const isLoading = useAtomValue(browseLoadingAtom);
  const totalPages = useAtomValue(browseTotalPagesAtom);
  const [filter, setFilter] = useAtom(productFilterAtom);
  const [likedProductIds, setLikedProductIds] = useAtom(likedProductIdsAtom);

  const products = useMemo(
    () =>
      browseIds
        .map((id) => entities[id])
        .filter((product): product is Product => Boolean(product)),
    [browseIds, entities],
  );

  const setPage = useCallback(
    (page: number) => setFilter((prev) => ({ ...prev, page })),
    [setFilter],
  );

  const getProductById = useCallback(
    (productId: string): Product | undefined => entities[productId],
    [entities],
  );

  const toggleLike = useCallback(
    async (productId: string) => {
      if (!firebaseUser) {
        return;
      }
      const token = await firebaseUser.getIdToken();
      const isCurrentlyLiked = likedProductIds.has(productId);

      // 楽観的更新: サーバー応答を待たずに先にUIへ反映する
      setLikedProductIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlyLiked) {
          next.delete(productId);
        } else {
          next.add(productId);
        }
        return next;
      });

      try {
        await toggleProductLikeApi(productId, !isCurrentlyLiked, token);
      } catch (error) {
        console.error('いいねの更新に失敗しました', error);
        // 失敗時はロールバック
        setLikedProductIds((prev) => {
          const next = new Set(prev);
          if (isCurrentlyLiked) {
            next.add(productId);
          } else {
            next.delete(productId);
          }
          return next;
        });
      }
    },
    [firebaseUser, likedProductIds, setLikedProductIds],
  );

  return {
    products,
    isLoading,
    totalPages,
    currentPage: filter.page,
    likedProductIds,
    setPage,
    toggleLike,
    getProductById,
  };
};

/** URLのproductIdに対応する商品を取得する（キャッシュに無ければ個別に取得する） */
export const useProductDetail = (productId: string | undefined) => {
  const { firebaseUser } = useAuth();
  const [entities, setEntities] = useAtom(productEntitiesAtom);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!productId || entities[productId]) {
      return;
    }
    let isMounted = true;
    (async () => {
      setIsLoading(true);
      try {
        const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
        const product = await fetchProductById(productId, token);
        if (isMounted) {
          setEntities((prev) => ({ ...prev, [product.id]: product }));
        }
      } catch (error) {
        console.error('商品情報の取得に失敗しました', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [productId, entities, firebaseUser, setEntities]);

  return {
    product: productId ? entities[productId] : undefined,
    isLoading,
  };
};

/** マイページ用: 自分が出品した商品といいねした商品を取得する */
export const useMyProducts = () => {
  const { firebaseUser, currentUser } = useAuth();
  const entities = useAtomValue(productEntitiesAtom);
  const setEntities = useSetAtom(productEntitiesAtom);
  const [listedIds, setListedIds] = useAtom(myListedProductIdsAtom);
  const [isListedLoading, setIsListedLoading] = useAtom(myListedLoadingAtom);
  const [likedIds, setLikedIds] = useAtom(myLikedProductIdsAtom);
  const [isLikedLoading, setIsLikedLoading] = useAtom(myLikedLoadingAtom);

  useEffect(() => {
    if (!firebaseUser || !currentUser) {
      return;
    }
    let isMounted = true;
    (async () => {
      setIsListedLoading(true);
      try {
        const token = await firebaseUser.getIdToken();
        const result = await fetchProducts(
          { ...defaultProductFilter, sellerId: currentUser.id, pageSize: 50 },
          token,
        );
        if (isMounted) {
          setEntities((prev) => mergeEntities(prev, result.items));
          setListedIds(result.items.map((item) => item.id));
        }
      } catch (error) {
        console.error('出品した商品の取得に失敗しました', error);
      } finally {
        if (isMounted) {
          setIsListedLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [firebaseUser, currentUser, setEntities, setIsListedLoading, setListedIds]);

  useEffect(() => {
    if (!firebaseUser) {
      return;
    }
    let isMounted = true;
    (async () => {
      setIsLikedLoading(true);
      try {
        const token = await firebaseUser.getIdToken();
        const result = await fetchProducts(
          { ...defaultProductFilter, likedOnly: true, pageSize: 50 },
          token,
        );
        if (isMounted) {
          setEntities((prev) => mergeEntities(prev, result.items));
          setLikedIds(result.items.map((item) => item.id));
        }
      } catch (error) {
        console.error('いいねした商品の取得に失敗しました', error);
      } finally {
        if (isMounted) {
          setIsLikedLoading(false);
        }
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [firebaseUser, setEntities, setIsLikedLoading, setLikedIds]);

  return {
    listedProducts: listedIds
      .map((id) => entities[id])
      .filter((product): product is Product => Boolean(product)),
    isListedLoading,
    likedProducts: likedIds
      .map((id) => entities[id])
      .filter((product): product is Product => Boolean(product)),
    isLikedLoading,
  };
};

/** 出品フォームの入力内容(グローバルstate)を扱うフック */
export const useProductForm = () => {
  const { firebaseUser } = useAuth();
  const [form, setForm] = useAtom(productFormAtom);
  const [isSubmitting, setIsSubmitting] = useAtom(productSubmittingAtom);
  const [formError, setFormError] = useAtom(productFormErrorAtom);
  const [createdProduct, setCreatedProduct] = useAtom(createdProductAtom);
  const setEntities = useSetAtom(productEntitiesAtom);

  const updateForm = useCallback(
    (patch: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...patch })),
    [setForm],
  );

  const setImage = useCallback(
    (file: File | null) => {
      setForm((prev) => ({
        ...prev,
        image: file,
        imagePreview: file ? URL.createObjectURL(file) : null,
      }));
    },
    [setForm],
  );

  const resetForm = useCallback(() => {
    setForm(initialProductFormState);
    setCreatedProduct(null);
  }, [setForm, setCreatedProduct]);

  const submitProductForm = useCallback(async () => {
    setFormError(null);
    const price = Number(form.price);

    if (form.title.trim().length === 0) {
      setFormError('商品名を入力してください。');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError('価格は1円以上の数値で入力してください。');
      return;
    }
    if (form.description.trim().length === 0) {
      setFormError('商品説明を入力してください。');
      return;
    }
    if (!firebaseUser) {
      setFormError('ログインが必要です。');
      return;
    }

    setIsSubmitting(true);
    try {
      const token = await firebaseUser.getIdToken();
      const created = await createProductApi(
        {
          title: form.title,
          price,
          category: form.category,
          condition: form.condition,
          description: form.description,
          image: form.image,
        },
        token,
      );
      setEntities((prev) => ({ ...prev, [created.id]: created }));
      setCreatedProduct(created);
      setForm(initialProductFormState);
    } catch (error) {
      console.error(error);
      setFormError('商品の出品に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  }, [form, firebaseUser, setCreatedProduct, setEntities, setForm, setFormError, setIsSubmitting]);

  return {
    form,
    updateForm,
    setImage,
    resetForm,
    submitProductForm,
    isSubmitting,
    formError,
    createdProduct,
  };
};

export default useProducts;
