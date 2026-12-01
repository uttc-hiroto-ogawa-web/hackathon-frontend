import { FC, FormEvent, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text } from "smarthr-ui";
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  type ProductCategory,
  type ProductCondition,
} from "../../types/product";
import {
  defaultSearchParams,
  ORDER_OPTIONS,
  SORT_OPTIONS,
  type ProductSearchParams,
  type SortKey,
  type SortOrder,
} from "../../types/search";
import { MAX_SEARCH_TERM_LENGTH, validateSearchParams, type SearchErrors } from "../../utils/search";
import { t, tOptions } from "../../i18n/t";

/** カテゴリの選択肢(表示名は、呼ぶたびに、いまの表示言語になる) */
const categorySelect = () => [
  { value: "", label: t("すべて") },
  ...CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) })),
];

type Props = {
  /** 現在の(検索済みの)条件 */
  value: ProductSearchParams;
  /** 「検索」を押した(入力が正しい)ときに呼ばれる */
  onSearch: (params: ProductSearchParams) => void;
};

/**
 * 商品の検索フォーム(トップ・出品者ページ・マイページで共通)。
 * - キーワード・除外キーワード・カテゴリ: いつでも単独で使える
 * - 価格・出品日・商品の状態での絞り込み、並べ替え(項目と昇順/降順)は「絞り込み・並べ替え」を開いて指定する
 * 入力は送信前に検証し、サーバーでも同じ検証を行う。
 */
export const ProductSearchForm: FC<Props> = ({ value, onSearch }) => {
  const [draft, setDraft] = useState<ProductSearchParams>(value);
  const [errors, setErrors] = useState<SearchErrors>({});

  const update = <K extends keyof ProductSearchParams>(key: K, next: ProductSearchParams[K]) =>
    setDraft((prev) => ({ ...prev, [key]: next }));

  const toggleCondition = (condition: ProductCondition) =>
    setDraft((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter((c) => c !== condition)
        : [...prev.conditions, condition],
    }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validateSearchParams(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSearch({ ...draft, keyword: draft.keyword.trim(), exclude: draft.exclude.trim() });
  };

  const handleReset = () => {
    setDraft(defaultSearchParams);
    setErrors({});
    onSearch(defaultSearchParams);
  };

  const fieldError = (key: keyof ProductSearchParams) =>
    errors[key] ? (
      <ResponseMessage status="error" role="alert">
        {errors[key]}
      </ResponseMessage>
    ) : null;

  const hasDetail =
    draft.conditions.length > 0 ||
    draft.minPrice !== "" ||
    draft.maxPrice !== "" ||
    draft.listedFrom !== "" ||
    draft.listedTo !== "" ||
    draft.sort !== defaultSearchParams.sort ||
    draft.order !== defaultSearchParams.order;

  return (
    <form onSubmit={handleSubmit} noValidate className="search-form">
      <Stack gap={1}>
        <Cluster gap={1} align="end">
          <FormControl label={t("キーワード")}>
            <Input
              name="keyword"
              value={draft.keyword}
              maxLength={MAX_SEARCH_TERM_LENGTH}
              onChange={(e) => update("keyword", e.target.value)}
            />
          </FormControl>
          <FormControl label={t("除外キーワード(空白区切り)")}>
            <Input
              name="exclude"
              value={draft.exclude}
              placeholder={t("例: 傷 汚れ")}
              onChange={(e) => update("exclude", e.target.value)}
            />
          </FormControl>
          <FormControl label={t("カテゴリ")}>
            <Select
              name="category"
              options={categorySelect()}
              value={draft.category}
              onChangeValue={(v) => update("category", v as ProductCategory | "")}
            />
          </FormControl>
        </Cluster>
        {fieldError("keyword")}
        {fieldError("exclude")}

        <details className="search-form__detail" open={hasDetail}>
          <summary>{t("絞り込み・並べ替え")}</summary>
          <Stack gap={1}>
            <Cluster gap={1} align="end">
              <FormControl label={t("価格(下限・円)")}>
                <Input
                  name="minPrice"
                  inputMode="numeric"
                  value={draft.minPrice}
                  onChange={(e) => update("minPrice", e.target.value)}
                />
              </FormControl>
              <FormControl label={t("価格(上限・円)")}>
                <Input
                  name="maxPrice"
                  inputMode="numeric"
                  value={draft.maxPrice}
                  onChange={(e) => update("maxPrice", e.target.value)}
                />
              </FormControl>
            </Cluster>
            {fieldError("minPrice")}
            {fieldError("maxPrice")}

            <Cluster gap={1} align="end">
              <FormControl label={t("出品日(から)")}>
                <Input
                  type="date"
                  name="listedFrom"
                  value={draft.listedFrom}
                  onChange={(e) => update("listedFrom", e.target.value)}
                />
              </FormControl>
              <FormControl label={t("出品日(まで)")}>
                <Input
                  type="date"
                  name="listedTo"
                  value={draft.listedTo}
                  onChange={(e) => update("listedTo", e.target.value)}
                />
              </FormControl>
            </Cluster>
            {fieldError("listedFrom")}
            {fieldError("listedTo")}

            <fieldset className="search-form__conditions">
              <legend>
                <Text size="S" weight="bold">{t("商品の状態(複数選択可)")}</Text>
              </legend>
              <Cluster gap={1}>
                {CONDITION_OPTIONS.map((option) => (
                  <label key={option.value} className="search-form__check">
                    <input
                      type="checkbox"
                      checked={draft.conditions.includes(option.value)}
                      onChange={() => toggleCondition(option.value)}
                    />
                    {t(option.label)}
                  </label>
                ))}
              </Cluster>
            </fieldset>
            {fieldError("conditions")}

            <Cluster gap={1} align="end">
              <FormControl label={t("並べ替え")}>
                <Select
                  name="sort"
                  options={tOptions(SORT_OPTIONS)}
                  value={draft.sort}
                  onChangeValue={(v) => update("sort", v as SortKey)}
                />
              </FormControl>
              <FormControl label={t("順序")}>
                <Select
                  name="order"
                  options={tOptions(ORDER_OPTIONS)}
                  value={draft.order}
                  onChangeValue={(v) => update("order", v as SortOrder)}
                />
              </FormControl>
            </Cluster>
          </Stack>
        </details>

        <Cluster gap={1}>
          <Button type="submit" variant="primary">{t("検索")}</Button>
          <Button type="button" onClick={handleReset}>{t("条件をリセット")}</Button>
        </Cluster>
      </Stack>
    </form>
  );
};

export default ProductSearchForm;
