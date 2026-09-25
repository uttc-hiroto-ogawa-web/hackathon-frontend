import type { ProductCategory } from './product';

export type GenerateDescriptionRequest = {
  title: string;
  category: ProductCategory;
  image: File | null;
};

export type AskQuestionRequest = {
  productId: string;
  question: string;
};

export type QAEntry = {
  question: string;
  answer: string;
};

export type ContentAnalysisResult = {
  flaggedProductIds: string[];
};
