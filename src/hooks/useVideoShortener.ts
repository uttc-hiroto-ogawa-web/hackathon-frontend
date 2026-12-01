import { useCallback, useState } from "react";
import { getApiErrorCode, getApiErrorMessage } from "../api/client";
import { fetchDraftClip, shortenVideo } from "../api/videoApi";
import { useProductForm } from "./useProducts";
import { validateVideoFile } from "../utils/video";
import { t } from "../i18n/t";

/** 出品フォームの商品動画: 選択・AIでの10秒への短縮・プレビュー・削除 */
export const useVideoShortener = () => {
  const { form, updateForm } = useProductForm();
  const [isShortening, setIsShortening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const revokeClip = useCallback(() => {
    if (form.videoClipUrl) URL.revokeObjectURL(form.videoClipUrl);
  }, [form.videoClipUrl]);

  /** 動画を選ぶ。形式・サイズ・長さを検証し、問題なければフォームに保持する */
  const selectVideo = useCallback(
    async (file: File | null) => {
      setError(null);
      if (!file) return;
      const problem = await validateVideoFile(file);
      if (problem) {
        setError(problem);
        return;
      }
      // 別の動画に替えたら、前の短縮結果は使えない(依頼の残り回数は引き継ぐ。選び直しで回数を増やせないように)
      revokeClip();
      updateForm({ video: file, videoClipUrl: null });
    },
    [revokeClip, updateForm],
  );

  /** 動画を外す(短縮結果も破棄)。依頼の残り回数は保持する */
  const removeVideo = useCallback(() => {
    setError(null);
    revokeClip();
    updateForm({ video: null, videoClipUrl: null });
  }, [revokeClip, updateForm]);

  /** AIで10秒に短縮する(2回目以降は、残り回数の範囲で再依頼) */
  const shorten = useCallback(async () => {
    if (!form.video || !form.image) return;
    setError(null);
    setIsShortening(true);
    try {
      const result = await shortenVideo({
        title: form.title.trim(),
        image: form.image,
        video: form.video,
        draftId: form.videoDraftId,
      });
      const blob = await fetchDraftClip(result.draft_id);
      revokeClip();
      updateForm({
        videoDraftId: result.draft_id,
        videoClipUrl: URL.createObjectURL(blob),
        videoAttemptsLeft: result.attempts_left,
      });
    } catch (e) {
      console.error("動画の短縮に失敗しました", e);
      const code = getApiErrorCode(e);
      if (code === "VIDEO_ATTEMPTS_EXCEEDED") {
        updateForm({ videoAttemptsLeft: 0 });
      } else if (code === "VIDEO_DRAFT_NOT_FOUND") {
        // 保管期限切れ。作業をやり直す
        revokeClip();
        updateForm({ videoDraftId: null, videoClipUrl: null, videoAttemptsLeft: null });
      }
      setError(getApiErrorMessage(e, t("動画を短縮できませんでした。時間をおいて、もう一度お試しください。")));
    } finally {
      setIsShortening(false);
    }
  }, [form.image, form.title, form.video, form.videoDraftId, revokeClip, updateForm]);

  return { form, isShortening, error, selectVideo, removeVideo, shorten };
};
