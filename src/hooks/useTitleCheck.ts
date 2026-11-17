import { useEffect, useState } from "react";
import { checkTitleAllowed } from "../api/aiApi";
import { containsProhibitedKeyword } from "../utils/prohibited";

const DEBOUNCE_MS = 800;

/**
 * 商品名が出品禁止の商品でないかを、入力中に確認する。
 * まず禁止キーワードを端末内で即時に判定し、該当しなければ少し待ってサーバー(AI)に確認する。
 * これは入力中の案内で、最終的な審査は出品時にサーバーで必ず行われる。
 */
export const useTitleCheck = (title: string): { prohibited: boolean; checking: boolean } => {
  const trimmed = title.trim();
  const localHit = trimmed !== "" && containsProhibitedKeyword(trimmed);
  const [serverHit, setServerHit] = useState<{ title: string; prohibited: boolean } | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (trimmed.length < 2 || localHit) {
      setChecking(false);
      return;
    }
    let cancelled = false;
    setChecking(true);
    const timer = window.setTimeout(() => {
      void checkTitleAllowed(trimmed).then((result) => {
        if (cancelled) return;
        setServerHit({ title: trimmed, prohibited: result.prohibited });
        setChecking(false);
      });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmed, localHit]);

  // 判定結果は、判定したときの商品名と今の商品名が一致するときだけ使う
  const serverProhibited = serverHit !== null && serverHit.title === trimmed && serverHit.prohibited;
  return { prohibited: localHit || serverProhibited, checking };
};
