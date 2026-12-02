import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  browseLoadingAtom,
  browseProductIdsAtom,
  browseTotalCountAtom,
  defaultProductFilter,
  initialProductFormState,
  likedProductIdsAtom,
  myLikedProductIdsAtom,
  myListedProductIdsAtom,
  myPageLoadingAtom,
  myPurchasesAtom,
  productEntitiesAtom,
  productFilterAtom,
  productFormAtom,
  productFormErrorAtom,
  productSubmittingAtom,
  type ProductFilter,
} from "../store/productAtoms";
import {
  createProduct as createProductApi,
  fetchLikedProductIds,
  fetchMyLikedProducts,
  fetchMyProducts,
  fetchProductById,
  deleteProduct,
  fetchProducts,
  setProductLike,
} from "../api/productApi";
import { fetchMyPurchases } from "../api/purchaseApi";
import { isAdminUser } from "../utils/role";
import { getApiErrorCode, getApiErrorMessage } from "../api/client";
import { useAuth } from "./useAuth";
import { charLength, isValidPrice } from "../utils/validation";
import type { Product } from "../types/product";
import { t } from "../i18n/t";

const mergeEntities = (
  prev: Record<number, Product>,
  items: Product[],
): Record<number, Product> => {
  const next = { ...prev };
  items.forEach((item) => {
    next[item.id] = item;
  });
  return next;
};

type ProductQueryOptions = Partial<Omit<ProductFilter, "page">>;

const searchKey = (options: ProductQueryOptions): string => JSON.stringify(options.search ?? null);

/**
 * 一覧の取得条件(キーワード・カテゴリなど)をグローバルなフィルタに反映し、
 * バックエンド(Cloud Run上のGo API)から商品一覧を取得する。
 * ページコンポーネントで1回だけ呼び出すことを想定している。
 */
export const useProductQuery = (options: ProductQueryOptions = {}) => {
  const [filter, setFilter] = useAtom(productFilterAtom);
  const setEntities = useSetAtom(productEntitiesAtom);
  const setBrowseIds = useSetAtom(browseProductIdsAtom);
  const setTotalCount = useSetAtom(browseTotalCountAtom);
  const [isLoading, setIsLoading] = useAtom(browseLoadingAtom);
  const requestSeq = useRef(0);

  useEffect(() => {
    setFilter({ ...defaultProductFilter, ...options, page: 1 });
    // 検索条件(中身が同じなら再取得しない)・ページサイズが変化したときのみフィルタを更新する
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchKey(options), options.pageSize]);

  const loadProducts = useCallback(async () => {
    // 連続入力(キーワード検索など)で古い応答が新しい結果を上書きしないよう、最新のリクエストだけ反映する
    const seq = ++requestSeq.current;
    setIsLoading(true);
    try {
      const result = await fetchProducts(filter);
      if (seq !== requestSeq.current) return;
      setEntities((prev) => mergeEntities(prev, result.items));
      setBrowseIds(result.items.map((item) => item.id));
      setTotalCount(result.total);
    } catch (error) {
      if (seq !== requestSeq.current) return;
      console.error("商品の取得に失敗しました", error);
      setBrowseIds([]);
      setTotalCount(0);
    } finally {
      if (seq === requestSeq.current) {
        setIsLoading(false);
      }
    }
  }, [filter, setBrowseIds, setEntities, setIsLoading, setTotalCount]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return { isLoading, refetch: loadProducts };
};

/** ログイン状態に合わせて「いいね済み商品ID」を同期する。App で1回だけ呼ぶ */
export const useLikeSync = () => {
  const { currentUser } = useAuth();
  const setLikedProductIds = useSetAtom(likedProductIdsAtom);

  useEffect(() => {
    if (!currentUser) {
      setLikedProductIds(new Set());
      return;
    }
    let isMounted = true;
    fetchLikedProductIds()
      .then((ids) => {
        if (isMounted) setLikedProductIds(new Set(ids));
      })
      .catch((error) => console.error("いいね一覧の取得に失敗しました", error));
    return () => {
      isMounted = false;
    };
  }, [currentUser, setLikedProductIds]);
};

/** ブラウズ中の商品一覧・いいね状態を参照/操作する(一覧・カードから直接利用) */
export const useProducts = () => {
  const { currentUser } = useAuth();
  const [entities, setEntities] = useAtom(productEntitiesAtom);
  const browseIds = useAtomValue(browseProductIdsAtom);
  const isLoading = useAtomValue(browseLoadingAtom);
  const totalCount = useAtomValue(browseTotalCountAtom);
  const [filter, setFilter] = useAtom(productFilterAtom);
  const [likedProductIds, setLikedProductIds] = useAtom(likedProductIdsAtom);

  const products = useMemo(
    () =>
      browseIds
        .map((id) => entities[id])
        .filter((product): product is Product => Boolean(product)),
    [browseIds, entities],
  );

  const totalPages = Math.max(1, Math.ceil(totalCount / filter.pageSize));

  const setPage = useCallback(
    (page: number) => setFilter((prev) => ({ ...prev, page })),
    [setFilter],
  );

  const getProductById = useCallback(
    (productId: number): Product | undefined => entities[productId],
    [entities],
  );

  const toggleLike = useCallback(
    async (productId: number) => {
      // 管理者(管理運用者・管理閲覧者)は、いいねができない(サーバーも拒否する)
      if (!currentUser || isAdminUser(currentUser)) {
        return;
      }
      const wasLiked = likedProductIds.has(productId);
      const delta = wasLiked ? -1 : 1;

      const apply = (liked: boolean, countDelta: number) => {
        setLikedProductIds((prev) => {
          const next = new Set(prev);
          if (liked) next.add(productId);
          else next.delete(productId);
          return next;
        });
        setEntities((prev) => {
          const target = prev[productId];
          if (!target) return prev;
          return {
            ...prev,
            [productId]: {
              ...target,
              like_count: Math.max(0, target.like_count + countDelta),
            },
          };
        });
      };

      // 楽観的更新: サーバー応答を待たずに先にUIへ反映する
      apply(!wasLiked, delta);
      try {
        await setProductLike(productId, !wasLiked);
      } catch (error) {
        console.error("いいねの更新に失敗しました", error);
        apply(wasLiked, -delta); // 失敗時はロールバック
      }
    },
    [currentUser, likedProductIds, setEntities, setLikedProductIds],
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

/** URLのproductIdに対応する商品を取得する(キャッシュがあれば即表示しつつ、最新も取得する) */
export const useProductDetail = (productId: number | undefined) => {
  const [entities, setEntities] = useAtom(productEntitiesAtom);
  const [isLoading, setIsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!productId) {
      return;
    }
    let isMounted = true;
    setNotFound(false);
    setIsLoading(true);
    fetchProductById(productId)
      .then((product) => {
        if (isMounted) {
          setEntities((prev) => ({ ...prev, [product.id]: product }));
        }
      })
      .catch((error) => {
        console.error("商品情報の取得に失敗しました", error);
        if (isMounted) setNotFound(true);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [productId, setEntities]);

  return {
    product: productId ? entities[productId] : undefined,
    isLoading,
    notFound,
  };
};

/**
 * 出品の取り消し(未売却の商品のみ。マイページと商品詳細ページで共通)。
 * 成功なら { ok: true }。失敗時はエラーメッセージを返す。
 */
export const useCancelListing = () => {
  const setEntities = useSetAtom(productEntitiesAtom);
  const setListedIds = useSetAtom(myListedProductIdsAtom);
  const setLikedIds = useSetAtom(myLikedProductIdsAtom);
  const setBrowseIds = useSetAtom(browseProductIdsAtom);

  return useCallback(
    async (productId: number): Promise<{ ok: true } | { ok: false; message: string }> => {
      try {
        await deleteProduct(productId);
      } catch (error) {
        console.error("出品の取り消しに失敗しました", error);
        if (getApiErrorCode(error) === "PRODUCT_SOLD") {
          // 取り消そうとした直前に売れていた場合は、表示も売却済みに直す
          setEntities((prev) =>
            prev[productId] ? { ...prev, [productId]: { ...prev[productId], status: "sold" } } : prev,
          );
          return { ok: false, message: t("この商品はすでに購入されたため、取り消せません。") };
        }
        return { ok: false, message: getApiErrorMessage(error, t("出品を取り消せませんでした。")) };
      }
      setListedIds((prev) => prev.filter((id) => id !== productId));
      setLikedIds((prev) => prev.filter((id) => id !== productId));
      setBrowseIds((prev) => prev.filter((id) => id !== productId));
      setEntities((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
      return { ok: true };
    },
    [setBrowseIds, setEntities, setLikedIds, setListedIds],
  );
};

/** マイページ用: 出品した商品・いいねした商品・購入した商品を取得する */
export const useMyProducts = () => {
  const { currentUser } = useAuth();
  const [entities, setEntities] = useAtom(productEntitiesAtom);
  const [listedIds, setListedIds] = useAtom(myListedProductIdsAtom);
  const [likedIds, setLikedIds] = useAtom(myLikedProductIdsAtom);
  const [purchases, setPurchases] = useAtom(myPurchasesAtom);
  const [isLoading, setIsLoading] = useAtom(myPageLoadingAtom);

  useEffect(() => {
    if (!currentUser) {
      return;
    }
    let isMounted = true;
    setIsLoading(true);
    Promise.allSettled([
      fetchMyProducts(),
      fetchMyLikedProducts(),
      fetchMyPurchases(),
    ])
      .then(([listed, liked, bought]) => {
        if (!isMounted) return;
        const fetched: Product[] = [];
        if (listed.status === "fulfilled") {
          fetched.push(...listed.value.items);
          setListedIds(listed.value.items.map((p) => p.id));
        }
        if (liked.status === "fulfilled") {
          fetched.push(...liked.value.items);
          setLikedIds(liked.value.items.map((p) => p.id));
        }
        if (bought.status === "fulfilled") {
          setPurchases(bought.value.items);
          fetched.push(
            ...bought.value.items
              .map((purchase) => purchase.product)
              .filter((p): p is Product => Boolean(p)),
          );
        }
        setEntities((prev) => mergeEntities(prev, fetched));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [currentUser, setEntities, setIsLoading, setLikedIds, setListedIds, setPurchases]);

  const cancelListing = useCancelListing();

  const pick = (ids: number[]) =>
    ids.map((id) => entities[id]).filter((p): p is Product => Boolean(p));

  return {
    isLoading,
    listedProducts: pick(listedIds),
    likedProducts: pick(likedIds),
    purchasedProducts: pick(purchases.map((purchase) => purchase.product_id)),
    cancelListing,
  };
};

/** 出品フォームの入力内容(グローバルstate)を扱うフック */
export const useProductForm = () => {
  const [form, setForm] = useAtom(productFormAtom);
  const [isSubmitting, setIsSubmitting] = useAtom(productSubmittingAtom);
  const [formError, setFormError] = useAtom(productFormErrorAtom);
  const setEntities = useSetAtom(productEntitiesAtom);

  const updateForm = useCallback(
    (patch: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...patch })),
    [setForm],
  );

  const setImage = useCallback(
    (file: File | null) => {
      setForm((prev) => {
        if (prev.imagePreview) {
          URL.revokeObjectURL(prev.imagePreview);
        }
        return {
          ...prev,
          image: file,
          imagePreview: file ? URL.createObjectURL(file) : null,
        };
      });
    },
    [setForm],
  );

  const resetForm = useCallback(() => {
    setForm((prev) => {
      if (prev.imagePreview) {
        URL.revokeObjectURL(prev.imagePreview);
      }
      if (prev.videoClipUrl) {
        URL.revokeObjectURL(prev.videoClipUrl);
      }
      return initialProductFormState;
    });
    setFormError(null);
  }, [setForm, setFormError]);

  /** 出品する。成功したら作成された商品を返し、失敗したら null(エラーは formError に入る) */
  const submitProductForm = useCallback(async (): Promise<Product | null> => {
    setFormError(null);
    const price = Number(form.price);

    if (form.title.trim().length === 0) {
      setFormError("商品名を入力してください。");
      return null;
    }
    if (charLength(form.title.trim()) > 100) {
      setFormError("商品名は100文字以内で入力してください。");
      return null;
    }
    if (!form.price.trim() || !isValidPrice(price)) {
      setFormError("価格は1〜10,000,000の整数で入力してください。");
      return null;
    }
    if (form.description.trim().length === 0) {
      setFormError("商品説明を入力してください。");
      return null;
    }
    if (charLength(form.description.trim()) > 2000) {
      setFormError("商品説明は2000文字以内で入力してください。");
      return null;
    }
    if (form.image && form.image.size > 5 * 1024 * 1024) {
      setFormError("画像は5MB以下にしてください。");
      return null;
    }

    // 動画を選んだのに、AIでの短縮がまだなら出品できない(元の動画は出品に使われないため)
    if (form.video && !form.videoClipUrl) {
      setFormError(
        "動画を付けるには「AIで動画を10秒に短縮」を押してください。動画なしで出品する場合は、動画を削除してください。",
      );
      return null;
    }

    setIsSubmitting(true);
    try {
      const created = await createProductApi({
        title: form.title.trim(),
        price,
        category: form.category,
        condition: form.condition,
        description: form.description.trim(),
        image: form.image,
        videoDraftId: form.video && form.videoClipUrl ? form.videoDraftId : null,
      });
      setEntities((prev) => ({ ...prev, [created.id]: created }));
      return created;
    } catch (error) {
      console.error("出品に失敗しました", error);
      setFormError(
        getApiErrorMessage(
          error,
          t("商品の出品に失敗しました。時間をおいて再度お試しください。"),
        ),
      );
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [form, setEntities, setFormError, setIsSubmitting]);

  return {
    form,
    updateForm,
    setImage,
    resetForm,
    submitProductForm,
    isSubmitting,
    formError,
  };
};

export default useProducts;
