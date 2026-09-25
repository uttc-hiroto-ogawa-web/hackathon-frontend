import { apiClient, authHeader } from './client';
import type { AskQuestionRequest, GenerateDescriptionRequest } from '../types/ai';

/**
 * 商品説明の自動生成。Gemini APIキーはフロントに持たせず、
 * バックエンド（Gemini Enterprise Agent Platform連携）経由で呼び出す。
 */
export const generateProductDescription = async (
  request: GenerateDescriptionRequest,
  token?: string,
): Promise<string> => {
  const formData = new FormData();
  formData.append('title', request.title);
  formData.append('category', request.category);
  if (request.image) {
    formData.append('image', request.image);
  }

  const { data } = await apiClient.post<{ description: string }>(
    '/api/ai/description',
    formData,
    {
      headers: { ...authHeader(token), 'Content-Type': 'multipart/form-data' },
    },
  );
  return data.description;
};

export const answerProductQuestion = async (
  request: AskQuestionRequest,
  token?: string,
): Promise<string> => {
  const { data } = await apiClient.post<{ answer: string }>(
    '/api/ai/question',
    request,
    { headers: authHeader(token) },
  );
  return data.answer;
};

/** 画像・キャプションの関係性分析と不適切コンテンツの自動検出をまとめて行う */
export const analyzeProductContent = async (
  productIds: string[],
  token?: string,
): Promise<string[]> => {
  const { data } = await apiClient.post<{ flaggedProductIds: string[] }>(
    '/api/ai/content-analysis',
    { productIds },
    { headers: authHeader(token) },
  );
  return data.flaggedProductIds;
};
