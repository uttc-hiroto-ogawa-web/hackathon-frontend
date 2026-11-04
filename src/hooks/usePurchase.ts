import { useAtom, useSetAtom } from "jotai";
import { useCallback } from "react";
import {
  purchaseErrorAtom,
  purchaseShippingAddressAtom,
  purchaseSubmittingAtom,
} from "../store/purchaseAtoms";
import { productEntitiesAtom } from "../store/productAtoms";
import { createPurchase as createPurchaseApi } from "../api/purchaseApi";
import { getApiErrorMessage, getApiErrorStatus } from "../api/client";
import { validateAddressField } from "../utils/validation";

export const usePurchase = () => {
  const [shippingAddress, setShippingAddress] = useAtom(purchaseShippingAddressAtom);
  const [isSubmitting, setIsSubmitting] = useAtom(purchaseSubmittingAtom);
  const [errorMessage, setErrorMessage] = useAtom(purchaseErrorAtom);
  const setEntities = useSetAtom(productEntitiesAtom);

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
        setErrorMessage(`配送先住所: ${addressError}`);
        return false;
      }

      setIsSubmitting(true);
      try {
        await createPurchaseApi(productId, shippingAddress.trim());
        // 一覧・詳細のキャッシュ上でも売却済みにして、購入ボタンが残らないようにする
        setEntities((prev) =>
          prev[productId]
            ? { ...prev, [productId]: { ...prev[productId], status: "sold" } }
            : prev,
        );
        return true;
      } catch (error) {
        console.error("購入に失敗しました", error);
        if (getApiErrorStatus(error) === 409) {
          setErrorMessage("この商品はすでに購入されています。");
        } else {
          setErrorMessage(
            getApiErrorMessage(
              error,
              "購入処理に失敗しました。時間をおいて再度お試しください。",
            ),
          );
        }
        return false;
      } finally {
        setIsSubmitting(false);
      }
    },
    [shippingAddress, setEntities, setErrorMessage, setIsSubmitting],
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
