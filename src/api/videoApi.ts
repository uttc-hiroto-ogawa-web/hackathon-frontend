import { apiClient, apiBaseUrl } from "./client";

// 動画のアップロードとAI処理に時間がかかる
const VIDEO_TIMEOUT_MS = 240000;

export type ShortenVideoResult = {
  draft_id: string;
  attempts_used: number;
  attempts_left: number;
  start_sec: number;
  duration_sec: number;
  size_bytes: number;
};

/**
 * 動画をAIで10秒に短縮する。商品画像・商品名・動画がそろっていることが必要。
 * 2回目以降(追加の依頼)は、前回返された draft_id を渡す(サーバーが回数を数え、最初の1回+追加2回までに制限する)。
 * 元の動画はサーバーに保存されない(処理が終わると破棄される)。
 */
export const shortenVideo = async (params: {
  title: string;
  image: File;
  video: File;
  draftId?: string | null;
}): Promise<ShortenVideoResult> => {
  const formData = new FormData();
  formData.append("title", params.title);
  formData.append("image", params.image);
  formData.append("video", params.video);
  if (params.draftId) formData.append("draft_id", params.draftId);
  const { data } = await apiClient.post<ShortenVideoResult>("/api/ai/shorten-video", formData, {
    timeout: VIDEO_TIMEOUT_MS,
  });
  return data;
};

/** 出品前のプレビュー用に、短縮された動画を取得する(認証が必要なため、Blobとして取得する) */
export const fetchDraftClip = async (draftId: string): Promise<Blob> => {
  const { data } = await apiClient.get<Blob>(`/api/videos/drafts/${draftId}`, {
    responseType: "blob",
    timeout: VIDEO_TIMEOUT_MS,
  });
  return data;
};

/** 出品済み商品の短縮動画のURL(商品詳細ページの <video> が読み込む) */
export const productVideoUrl = (productId: number): string =>
  `${apiBaseUrl}/api/products/${productId}/video`;
