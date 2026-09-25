import { useAtom, useAtomValue } from 'jotai';
import { useCallback } from 'react';
import {
  aiAskErrorAtom,
  aiAskingAtom,
  aiGenerationErrorAtom,
  aiGeneratingAtom,
  flaggedProductIdsAtom,
  qaHistoryAtom,
} from '../store/aiAtoms';
import { currentProductIdAtom, productFormAtom } from '../store/productAtoms';
import {
  analyzeProductContent,
  answerProductQuestion,
  generateProductDescription,
} from '../api/aiApi';
import { useAuth } from './useAuth';
import type { Product } from '../types/product';

export const useAI = () => {
  const { firebaseUser } = useAuth();
  const [form, setForm] = useAtom(productFormAtom);
  const currentProductId = useAtomValue(currentProductIdAtom);

  const [isGenerating, setIsGenerating] = useAtom(aiGeneratingAtom);
  const [generationError, setGenerationError] = useAtom(aiGenerationErrorAtom);

  const [isAsking, setIsAsking] = useAtom(aiAskingAtom);
  const [askError, setAskError] = useAtom(aiAskErrorAtom);
  const [qaHistory, setQaHistory] = useAtom(qaHistoryAtom);

  const [flaggedProductIds, setFlaggedProductIds] = useAtom(flaggedProductIdsAtom);

  /** 商品出品フォームの入力値(グローバルstate)を元にGeminiで説明文を生成する */
  const generateDescription = useCallback(async () => {
    setGenerationError(null);

    if (form.title.trim().length === 0) {
      setGenerationError('商品名を入力してからAI生成を実行してください。');
      return;
    }

    setIsGenerating(true);
    try {
      const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
      const description = await generateProductDescription(
        { title: form.title, category: form.category, image: form.image },
        token,
      );
      setForm((prev) => ({ ...prev, description }));
    } catch (error) {
      console.error(error);
      setGenerationError(
        '説明文の自動生成に失敗しました。しばらくしてから再度お試しください。',
      );
    } finally {
      setIsGenerating(false);
    }
  }, [form, firebaseUser, setForm, setGenerationError, setIsGenerating]);

  /** 現在表示中の商品(currentProductIdAtom)に対してAIへ質問する */
  const askQuestion = useCallback(
    async (question: string) => {
      setAskError(null);
      if (!currentProductId) {
        return;
      }

      setIsAsking(true);
      try {
        const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
        const answer = await answerProductQuestion(
          { productId: currentProductId, question },
          token,
        );
        setQaHistory((prev) => ({
          ...prev,
          [currentProductId]: [...(prev[currentProductId] ?? []), { question, answer }],
        }));
      } catch (error) {
        console.error(error);
        setAskError(
          '質問応答の取得に失敗しました。しばらくしてから再度お試しください。',
        );
      } finally {
        setIsAsking(false);
      }
    },
    [currentProductId, firebaseUser, setAskError, setIsAsking, setQaHistory],
  );

  /** 一覧表示中の商品群を対象に、画像・キャプションの分析と不適切コンテンツ検出を行う */
  const scanProductsForInappropriateContent = useCallback(
    async (products: Product[]) => {
      if (products.length === 0) {
        return;
      }
      try {
        const token = firebaseUser ? await firebaseUser.getIdToken() : undefined;
        const flaggedIds = await analyzeProductContent(
          products.map((product) => product.id),
          token,
        );
        setFlaggedProductIds((prev) => new Set([...prev, ...flaggedIds]));
      } catch (error) {
        console.error('不適切コンテンツ検出に失敗しました', error);
      }
    },
    [firebaseUser, setFlaggedProductIds],
  );

  const flagInappropriate = useCallback(
    (productId: string) => flaggedProductIds.has(productId),
    [flaggedProductIds],
  );

  const qaHistoryForCurrentProduct = currentProductId
    ? qaHistory[currentProductId] ?? []
    : [];

  return {
    generateDescription,
    isGenerating,
    generationError,
    askQuestion,
    isAsking,
    askError,
    qaHistoryForCurrentProduct,
    scanProductsForInappropriateContent,
    flagInappropriate,
  };
};

export default useAI;
