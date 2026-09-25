import { atom } from 'jotai';
import type { QAEntry } from '../types/ai';

// 不適切コンテンツと判定された商品IDの集合
export const flaggedProductIdsAtom = atom<Set<string>>(new Set<string>());

export const aiGeneratingAtom = atom<boolean>(false);
export const aiGenerationErrorAtom = atom<string | null>(null);

// 商品IDをキーに質問応答の履歴を保持する
export const qaHistoryAtom = atom<Record<string, QAEntry[]>>({});
export const aiAskingAtom = atom<boolean>(false);
export const aiAskErrorAtom = atom<string | null>(null);
