import { useAtom, useSetAtom } from "jotai";
import { useCallback } from "react";
import {
  purchaseErrorAtom,
  purchaseShippingAddressAtom,
  purchaseSubmittingAtom,
} from "../store/purchaseAtoms";
import {
  browseProductIdsAtom,
  browseTotalCountAtom,
  productEntitiesAtom,
} from "../store/productAtoms";
import { createPurchase as createPurchaseApi } from "../api/purchaseApi";
import { getApiErrorCode, getApiErrorMessage } from "../api/client";
import { validateAddressField } from "../utils/validation";
import { t } from "../i18n/t";

export const usePurchase = () => {
  const [shippingAddress, setShippingAddress] = useAtom(purchaseShippingAddressAtom);
  const [isSubmitting, setIsSubmitting] = useAtom(purchaseSubmittingAtom);
  const [errorMessage, setErrorMessage] = useAtom(purchaseErrorAtom);
  const setEntities = useSetAtom(productEntitiesAtom);
  const [browseIds, setBrowseIds] = useAtom(browseProductIdsAtom);
  const setBrowseTotal = useSetAtom(browseTotalCountAtom);

  /** 売却済みになった商品を、キャッシュ上でも売却済みにし、商品一覧(販売中のみ)から取り除く */
  const markSoldLocally = useCallback(
    (productId: number) => {
      setEntities((prev) =>
        prev[productId]
          ? { ...prev, [productId]: { ...prev[productId], status: "sold" } }
          : prev,
      );
      if (browseIds.includes(productId)) {
        setBrowseIds(browseIds.filter((id) => id !== productId));
        setBrowseTotal((total) => Math.max(total - 1, 0));
      }
    },
    [browseIds, setEntities, setBrowseIds, setBrowseTotal],
  );

  const resetPurchaseState = useCallback(() => {
    setShippingAddress("");
    setErrorMessage(null);
  }, [setShippingAddress, setErrorMessage]);

  /** 購入を確定する。成功なら true */
  const submitPurchase = useCallback(
    async (productId: number): Promise<boolean> => {
      setErrorMessage(null);

      const addressError = validateAddressField(shippingAddress.trim());
      if (addressError) {
        setErrorMessage(t("配送先住所: {p0}", addressError));
        return false;
      }

      setIsSubmitting(true);
      try {
        await createPurchaseApi(productId, shippingAddress.trim());
        // 一覧から取り除き、詳細の購入ボタンも消す(購入履歴はマイページを開いたときに取得される)
        markSoldLocally(productId);
        return true;
      } catch (error) {
        console.error("購入に失敗しました", error);
        if (getApiErrorCode(error) === "PRODUCT_ALREADY_PURCHASED") {
          // 他の人が先に購入していた場合も、一覧と詳細の表示を最新にする
          markSoldLocally(productId);
          setErrorMessage(t("この商品はすでに他のユーザーに購入されています。"));
        } else {
          setErrorMessage(
            getApiErrorMessage(
              error,
              t("購入処理に失敗しました。時間をおいて再度お試しください。"),
            ),
          );
        }
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [shippingAddress, markSoldLocally, setErrorMessage, setIsSubmitting],
  );

  return {
    shippingAddress,
    setShippingAddress,
    isSubmitting,
    errorMessage,
    submitPurchase,
    resetPurchaseState,
  };
};

export default usePurchase;
