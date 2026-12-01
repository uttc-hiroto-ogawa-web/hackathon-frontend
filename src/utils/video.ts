
import { t } from "../i18n/t";
// 商品動画の検証。バックエンド(backend/video/video.go)と同じ上限。
// フロントの検証は利便性のため。サイズ・長さ・形式・解像度は、サーバーが中身を見て必ず再検証する。
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 30;
/** 動画の長さのメタデータの丸め誤差を許容する秒数(サーバーと同じ) */
const DURATION_SLACK = 0.3;
export const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
/** 短縮後の長さ(秒) */
export const CLIP_SECONDS = 10;
/** AIへの短縮依頼の上限(最初の1回 + 追加2回) */
export const MAX_VIDEO_ATTEMPTS = 3;

/** 種類とサイズの検証(動画を読み込まずにできるもの) */
export const validateVideoBasic = (file: { type: string; size: number }): string | undefined => {
  if (!VIDEO_TYPES.includes(file.type)) return t("動画はMP4・MOV・WebM形式のみ使用できます。");
  if (file.size === 0) return t("動画ファイルが空です。");
  if (file.size > MAX_VIDEO_BYTES) return t("動画は50MB以下にしてください。");
  return undefined;
};

/** ブラウザで動画のメタデータを読み、長さ(秒)を返す。読めなければ null */
export const readVideoDuration = (file: File): Promise<number | null> =>
  new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const element = document.createElement("video");
    const finish = (value: number | null) => {
      URL.revokeObjectURL(url);
      element.removeAttribute("src");
      resolve(value);
    };
    element.preload = "metadata";
    element.onloadedmetadata = () =>
      finish(Number.isFinite(element.duration) && element.duration > 0 ? element.duration : null);
    element.onerror = () => finish(null);
    element.src = url;
  });

/** 種類・サイズ・長さ(30秒以内)の検証。問題がなければ undefined */
export const validateVideoFile = async (file: File): Promise<string | undefined> => {
  const basic = validateVideoBasic(file);
  if (basic) return basic;
  const duration = await readVideoDuration(file);
  if (duration === null) return t("動画の長さを確認できませんでした。別の動画を選択してください。");
  if (duration > MAX_VIDEO_SECONDS + DURATION_SLACK) return t("動画は30秒以内にしてください。");
  return undefined;
};
