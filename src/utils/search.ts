import type { ProductSearchParams, ListQuery } from "../types/search";
import { CONDITION_OPTIONS } from "../types/product";
import { getLocale, t } from "../i18n/t";

// バックエンド(usecase/product_search.go)の検証と同じ値にする
export const MAX_SEARCH_TERM_LENGTH = 50;
export const MAX_EXCLUDE_KEYWORDS = 5;
export const MAX_SEARCH_PRICE = 10_000_000;

export type SearchErrors = Partial<Record<keyof ProductSearchParams, string>>;

const hasControlChar = (value: string): boolean =>
  // eslint-disable-next-line no-control-regex
  /[\u0000-\u001f\u007f-\u009f]/.test(value);

const splitExclude = (value: string): string[] =>
  Array.from(new Set(value.split(/\s+/).filter((word) => word !== "")));

const checkPrice = (value: string, label: string): string | undefined => {
  const trimmed = value.trim();
  if (trimmed === "") return undefined;
  if (!/^[0-9]+$/.test(trimmed)) return t("{p0}は半角数字で入力してください。", label);
  if (Number(trimmed) > MAX_SEARCH_PRICE) {
    return t("{p0}は{p1}円以下で入力してください。", label, MAX_SEARCH_PRICE.toLocaleString(getLocale()));
  }
  return undefined;
};

const checkDate = (value: string, label: string): string | undefined => {
  if (value === "") return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    return t("{p0}はYYYY-MM-DDの形式で入力してください。", label);
  }
  return undefined;
};

/**
 * 検索条件の検証(サーバーでも同じ検証を必ず行う。ここは入力中にすぐ知らせるためのもの)。
 * 問題がなければ空のオブジェクトを返す。
 */
export const validateSearchParams = (p: ProductSearchParams): SearchErrors => {
  const errors: SearchErrors = {};
  const keyword = p.keyword.trim();
  if (Array.from(keyword).length > MAX_SEARCH_TERM_LENGTH) {
    errors.keyword = t("キーワードは{p0}文字以内で入力してください。", MAX_SEARCH_TERM_LENGTH);
  } else if (hasControlChar(keyword)) {
    errors.keyword = t("キーワードに使用できない文字が含まれています。");
  }

  const words = splitExclude(p.exclude.trim());
  if (words.some((w) => Array.from(w).length > MAX_SEARCH_TERM_LENGTH)) {
    errors.exclude = t("除外キーワードは1語{p0}文字以内で入力してください。", MAX_SEARCH_TERM_LENGTH);
  } else if (hasControlChar(p.exclude)) {
    errors.exclude = t("除外キーワードに使用できない文字が含まれています。");
  } else if (words.length > MAX_EXCLUDE_KEYWORDS) {
    errors.exclude = t("除外キーワードは{p0}個までです。(空白で区切ります)", MAX_EXCLUDE_KEYWORDS);
  }

  errors.minPrice = checkPrice(p.minPrice, t("価格(下限)"));
  errors.maxPrice = checkPrice(p.maxPrice, t("価格(上限)"));
  if (!errors.minPrice && !errors.maxPrice && p.minPrice.trim() !== "" && p.maxPrice.trim() !== "") {
    if (Number(p.minPrice) > Number(p.maxPrice)) {
      errors.maxPrice = t("価格の上限は下限以上にしてください。");
    }
  }

  errors.listedFrom = checkDate(p.listedFrom, t("出品日(開始)"));
  errors.listedTo = checkDate(p.listedTo, t("出品日(終了)"));
  if (!errors.listedFrom && !errors.listedTo && p.listedFrom !== "" && p.listedTo !== "" && p.listedFrom > p.listedTo) {
    errors.listedTo = t("出品日の終了は開始以降にしてください。");
  }

  const allowed = new Set<string>(CONDITION_OPTIONS.map((o) => o.value));
  if (p.conditions.some((c) => !allowed.has(c))) {
    errors.conditions = t("商品の状態が不正です。");
  }

  // 値が undefined の項目は取り除く
  (Object.keys(errors) as (keyof ProductSearchParams)[]).forEach((k) => {
    if (!errors[k]) delete errors[k];
  });
  return errors;
};

/** APIに送るクエリへ変換する。空の項目は送らない(=絞り込まない) */
export const toQueryParams = (p: ProductSearchParams): ListQuery => ({
  keyword: p.keyword.trim() || undefined,
  exclude: p.exclude.trim() || undefined,
  category: p.category || undefined,
  condition: p.conditions.length > 0 ? p.conditions.join(",") : undefined,
  min_price: p.minPrice.trim() || undefined,
  max_price: p.maxPrice.trim() || undefined,
  listed_from: p.listedFrom || undefined,
  listed_to: p.listedTo || undefined,
  sort: p.sort,
  order: p.order,
});
