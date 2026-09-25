import { useAtom } from 'jotai';
import { useCallback } from 'react';
import {
  purchaseCompletedAtom,
  purchaseErrorAtom,
  purchaseShippingAddressAtom,
  purchaseSubmittingAtom,
} from '../store/purchaseAtoms';
import { createPurchase as createPurchaseApi } from '../api/purchaseApi';
import { useAuth } from './useAuth';

export const usePurchase = () => {
  const { firebaseUser } = useAuth();
  const [shippingAddress, setShippingAddress] = useAtom(purchaseShippingAddressAtom);
  const [isSubmitting, setIsSubmitting] = useAtom(purchaseSubmittingAtom);
  const [errorMessage, setErrorMessage] = useAtom(purchaseErrorAtom);
  const [isCompleted, setIsCompleted] = useAtom(purchaseCompletedAtom);

  const resetPurchaseState = useCallback(() => {
    setShippingAddress('');
    setErrorMessage(null);
    setIsCompleted(false);
  }, [setShippingAddress, setErrorMessage, setIsCompleted]);

  const submitPurchase = useCallback(
    async (productId: string) => {
      setErrorMessage(null);

      if (shippingAddress.trim().length === 0) {
        setErrorMessage('配送先住所を入力してください。');
        return;
      }
      if (!firebaseUser) {
        setErrorMessage('ログインが必要です。');
        return;
      }

      setIsSubmitting(true);
      try {
        const token = await firebaseUser.getIdToken();
        await createPurchaseApi({ productId, shippingAddress }, token);
        setIsCompleted(true);
      } catch (error) {
        console.error(error);
        setErrorMessage('購入処理に失敗しました。時間をおいて再度お試しください。');
      } finally {
        setIsSubmitting(false);
      }
    },
    [shippingAddress, firebaseUser, setErrorMessage, setIsCompleted, setIsSubmitting],
  );

  return {
    shippingAddress,
    setShippingAddress,
    isSubmitting,
    errorMessage,
    isCompleted,
    submitPurchase,
    resetPurchaseState,
  };
};

export default usePurchase;
