import { apiClient } from "./client";
import type { AskQuestionRequest, GenerateDescriptionRequest } from "../types/ai";

/**
 * 商品説明の自動生成。Geminiの認証情報はフロントに持たせず、
 * バックエンド(Gemini Enterprise Agent Platform連携)経由で呼び出す。
 */
export const generateProductDescription = async (
  request: GenerateDescriptionRequest,
): Promise<string> => {
  const { data } = await apiClient.post<{ description: string }>(
    "/api/ai/generate-description",
    request,
    { timeout: 60000 },
  );
  return data.description;
};

export const answerProductQuestion = async (
  request: AskQuestionRequest,
): Promise<string> => {
  const { data } = await apiClient.post<{ answer: string }>(
    "/api/ai/ask",
    { product_id: request.productId, question: request.question },
    { timeout: 60000 },
  );
  return data.answer;
};

/** 商品画像とキャプション(商品名・説明)の整合性をAIで確認する */
export const analyzeImageCaption = async (
  image: File,
  caption: string,
): Promise<string> => {
  const formData = new FormData();
  formData.append("image", image);
  formData.append("caption", caption);
  const { data } = await apiClient.post<{ analysis: string }>(
    "/api/ai/analyze-image",
    formData,
    { timeout: 60000 },
  );
  return data.analysis;
};
