import type { ProductCategory, ProductCondition } from "./product";

export type GenerateDescriptionRequest = {
  title: string;
  category: ProductCategory;
  condition: ProductCondition;
  keywords?: string;
};

export type AskQuestionRequest = {
  productId: number;
  question: string;
};

export type QAEntry = {
  question: string;
  answer: string;
};
