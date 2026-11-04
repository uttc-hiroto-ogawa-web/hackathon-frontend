import { atom } from "jotai";
import type { QAEntry } from "../types/ai";

// 説明文の自動生成
export const aiGeneratingAtom = atom<boolean>(false);
export const aiGenerationErrorAtom = atom<string | null>(null);

// 画像とキャプションの整合性チェック
export const aiAnalyzingAtom = atom<boolean>(false);
export const aiAnalysisResultAtom = atom<string | null>(null);
export const aiAnalysisErrorAtom = atom<string | null>(null);

// 商品IDをキーに質問応答の履歴を保持する
export const qaHistoryAtom = atom<Record<number, QAEntry[]>>({});
export const aiAskingAtom = atom<boolean>(false);
export const aiAskErrorAtom = atom<string | null>(null);
