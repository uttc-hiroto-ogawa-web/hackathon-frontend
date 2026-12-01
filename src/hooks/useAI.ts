import { useAtom, useAtomValue } from "jotai";
import { useCallback } from "react";
import {
  aiAnalysisErrorAtom,
  aiAnalysisResultAtom,
  aiAnalyzingAtom,
  aiAskErrorAtom,
  aiAskingAtom,
  aiGenerationErrorAtom,
  aiGeneratingAtom,
  qaHistoryAtom,
} from "../store/aiAtoms";
import { currentProductIdAtom, productFormAtom } from "../store/productAtoms";
import {
  analyzeImageCaption,
  answerProductQuestion,
  generateProductDescription,
} from "../api/aiApi";
import { getApiErrorMessage } from "../api/client";
import type { QAEntry } from "../types/ai";
import { t } from "../i18n/t";

export const useAI = () => {
  const [form, setForm] = useAtom(productFormAtom);
  const currentProductId = useAtomValue(currentProductIdAtom);

  const [isGenerating, setIsGenerating] = useAtom(aiGeneratingAtom);
  const [generationError, setGenerationError] = useAtom(aiGenerationErrorAtom);

  const [isAnalyzing, setIsAnalyzing] = useAtom(aiAnalyzingAtom);
  const [analysisResult, setAnalysisResult] = useAtom(aiAnalysisResultAtom);
  const [analysisError, setAnalysisError] = useAtom(aiAnalysisErrorAtom);

  const [isAsking, setIsAsking] = useAtom(aiAskingAtom);
  const [askError, setAskError] = useAtom(aiAskErrorAtom);
  const [qaHistory, setQaHistory] = useAtom(qaHistoryAtom);

  /** 商品出品フォームの入力値(グローバルstate)を元にGeminiで説明文を生成する */
  const generateDescription = useCallback(async () => {
    setGenerationError(null);

    if (form.title.trim().length === 0) {
      setGenerationError("商品名を入力してからAI生成を実行してください。");
      return;
    }

    setIsGenerating(true);
    try {
      const description = await generateProductDescription({
        title: form.title.trim(),
        category: form.category,
        condition: form.condition,
        // すでに書いてある説明文は「特徴・キーワード」として渡し、それを膨らませてもらう
        keywords: form.description.trim() || undefined,
      });
      setForm((prev) => ({ ...prev, description }));
    } catch (error) {
      console.error(error);
      setGenerationError(
        getApiErrorMessage(
          error,
          t("説明文の自動生成に失敗しました。しばらくしてから再度お試しください。"),
        ),
      );
    } finally {
      setIsGenerating(false);
    }
  }, [form, setForm, setGenerationError, setIsGenerating]);

  /** 出品フォームの画像と、商品名・説明文の整合性をAIで確認する */
  const analyzeImage = useCallback(async () => {
    setAnalysisError(null);
    setAnalysisResult(null);

    if (!form.image) {
      setAnalysisError("画像を選択してから実行してください。");
      return;
    }

    setIsAnalyzing(true);
    try {
      const caption = `${form.title}\n${form.description}`.trim();
      setAnalysisResult(await analyzeImageCaption(form.image, caption));
    } catch (error) {
      console.error(error);
      setAnalysisError(
        getApiErrorMessage(error, t("画像の分析に失敗しました。しばらくしてから再度お試しください。")),
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [form, setAnalysisError, setAnalysisResult, setIsAnalyzing]);

  /** 現在表示中の商品(currentProductIdAtom)に対してAIへ質問する */
  const askQuestion = useCallback(
    async (question: string) => {
      setAskError(null);
      if (!currentProductId) {
        return;
      }

      setIsAsking(true);
      try {
        const answer = await answerProductQuestion({
          productId: currentProductId,
          question,
        });
        setQaHistory((prev) => ({
          ...prev,
          [currentProductId]: [...(prev[currentProductId] ?? []), { question, answer }],
        }));
      } catch (error) {
        console.error(error);
        setAskError(
          getApiErrorMessage(
            error,
            t("質問応答の取得に失敗しました。しばらくしてから再度お試しください。"),
          ),
        );
      } finally {
        setIsAsking(false);
      }
    },
    [currentProductId, setAskError, setIsAsking, setQaHistory],
  );

  // 型を明示する(古いTypeScriptでは QAEntry[] | never[] のユニオンになり、map のコールバック引数が any になる)
  const qaHistoryForCurrentProduct: QAEntry[] = currentProductId
    ? (qaHistory[currentProductId] ?? [])
    : [];

  return {
    generateDescription,
    isGenerating,
    generationError,
    analyzeImage,
    isAnalyzing,
    analysisResult,
    analysisError,
    askQuestion,
    isAsking,
    askError,
    qaHistoryForCurrentProduct,
  };
};

export default useAI;
