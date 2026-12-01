import { useEffect } from "react";
import { useBlocker } from "react-router-dom";
import { t } from "../i18n/t";

export const UNSAVED_MESSAGE =
  "保存されていない変更があります。このページを離れると、変更は破棄されます。\nこのページを離れますか?";

/**
 * 未保存の変更があるとき、ページを離れる操作の前に確認する。
 * - アプリ内の移動(リンク・戻るボタン): 確認ダイアログを出し、「キャンセル」ならそのページに留まる。
 * - タブを閉じる・再読み込み・別サイトへの移動: ブラウザ標準の確認を出す。
 * (react-routerのデータルーターが必要。index.tsx で createBrowserRouter を使っている)
 */
export const useUnsavedGuard = (isDirty: boolean): void => {
  const blocker = useBlocker(isDirty);

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(t(UNSAVED_MESSAGE))) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // 古いブラウザ向け。表示される文言はブラウザ標準のもの
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);
};
