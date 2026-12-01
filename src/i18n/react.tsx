import { FC, ReactElement, useEffect, useSyncExternalStore } from "react";
import { Select } from "smarthr-ui";
import { LANGUAGES, type LangCode } from "./languages";
import { getLang, getRevision, isEnabled, setLang, subscribe, t, userText } from "./t";

/** 翻訳・言語の切り替えのたびに変わる値。使うと、その時点で描き直される。 */
export const useI18nRevision = (): number => useSyncExternalStore(subscribe, getRevision);

/**
 * 画面全体を、言語の切り替え・翻訳の到着のたびに描き直す(状態は保たれる。作り直しではなく、再描画)。
 * render は呼ばれるたびに新しい要素を作るので、子孫のコンポーネントも t() を呼び直す。
 */
export const I18nBoundary: FC<{ render: () => ReactElement }> = ({ render }) => {
  useI18nRevision();
  const lang = getLang();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t("次世代フリマ");
  });
  return render();
};

/**
 * 利用者が入力した文章(商品名・説明・メッセージなど)の表示。
 * 非表示語の変換(「**」)と翻訳をサーバーで行い、済むまでは(非表示語を見せないよう)見えなくしておく。
 * 表示は React のテキストとして行うため、HTMLとしては解釈されない(XSSにならない)。
 */
export const UserText: FC<{ text: string | null | undefined; className?: string }> = ({ text, className }) => {
  const r = userText(text);
  return (
    <span className={className} style={r.ready ? undefined : { visibility: "hidden" }}>
      {r.text}
    </span>
  );
};

/** ヘッダーの言語の選択。翻訳が使えない設定(DeepL未設定)のときは表示しない。 */
export const LanguageSelect: FC = () => {
  useI18nRevision();
  if (!isEnabled()) return null;
  return (
    <Select
      name="language"
      aria-label={t("表示言語")}
      title={t("表示言語")}
      options={LANGUAGES.map((l) => ({ value: l.code, label: l.label }))}
      value={getLang()}
      onChangeValue={(value) => setLang(value as LangCode)}
    />
  );
};
