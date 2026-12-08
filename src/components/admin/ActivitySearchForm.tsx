import { FC, FormEvent, useState } from "react";
import { Button, Cluster, FormControl, Input, Select, Stack } from "smarthr-ui";
import {
  ACTIVITY_CATEGORIES,
  emptyActivitySearch,
  type ActivityCategory,
  type ActivitySearchParams,
} from "../../types/admin";

type Props = {
  value: ActivitySearchParams;
  onSearch: (next: ActivitySearchParams) => void;
  /** 1人のユーザーの利用履歴では、ユーザー名の絞り込みは使わない */
  userScoped?: boolean;
};

const categoryOptions = [
  { value: "", label: "すべて" },
  ...ACTIVITY_CATEGORIES.map((c) => ({ value: c.value, label: `${c.icon} ${c.label}` })),
];

const sortOptions = (userScoped: boolean) => [
  { value: "time", label: "ログ日時" },
  { value: "category", label: "活動の種類" },
  ...(userScoped ? [] : [{ value: "user", label: "ユーザーID" }]),
];

const orderOptions = [
  { value: "desc", label: "降順(新しい順・Z→A)" },
  { value: "asc", label: "昇順(古い順・A→Z)" },
];

/**
 * 操作ログ・利用履歴の検索フォーム。
 * キーワードだけ・活動の種類だけでも検索できる(他の項目は空のままでよい)。
 * 並べ替えは、項目と昇順/降順を選べる(既定: ログ日時の新しい順)。
 */
export const ActivitySearchForm: FC<Props> = ({ value, onSearch, userScoped = false }) => {
  const [draft, setDraft] = useState<ActivitySearchParams>(value);
  const update = <K extends keyof ActivitySearchParams>(key: K, v: ActivitySearchParams[K]) =>
    setDraft((prev) => ({ ...prev, [key]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(draft);
  };
  const reset = () => {
    setDraft(emptyActivitySearch);
    onSearch(emptyActivitySearch);
  };

  return (
    <form onSubmit={submit} className="admin-search" aria-label="ログの検索">
      <Stack gap={1}>
        <Cluster gap={1} align="end">
          <FormControl label="キーワード" helpMessage="空白区切りで、すべてを含むものを探します">
            <Input
              name="keyword"
              value={draft.keyword}
              maxLength={50}
              onChange={(e) => update("keyword", e.target.value)}
            />
          </FormControl>
          <FormControl label="除外キーワード" helpMessage="空白区切りで、含まないものを探します">
            <Input
              name="exclude"
              value={draft.exclude}
              maxLength={250}
              onChange={(e) => update("exclude", e.target.value)}
            />
          </FormControl>
          <FormControl label="活動の種類">
            <Select
              name="category"
              options={categoryOptions}
              value={draft.category}
              onChangeValue={(v) => update("category", v as ActivityCategory | "")}
            />
          </FormControl>
        </Cluster>
        <details className="search-more">
          <summary>絞り込み・並べ替え</summary>
          <Stack gap={1}>
            <Cluster gap={1} align="end">
              <FormControl label="ログ日時(開始)">
                <Input
                  type="datetime-local"
                  name="from"
                  value={draft.from}
                  onChange={(e) => update("from", e.target.value)}
                />
              </FormControl>
              <FormControl label="ログ日時(終了)">
                <Input
                  type="datetime-local"
                  name="to"
                  value={draft.to}
                  onChange={(e) => update("to", e.target.value)}
                />
              </FormControl>
              {!userScoped && (
                <FormControl label="ユーザー名(完全一致)">
                  <Input
                    name="username"
                    value={draft.username}
                    maxLength={50}
                    onChange={(e) => update("username", e.target.value)}
                  />
                </FormControl>
              )}
            </Cluster>
            <Cluster gap={1} align="end">
              <FormControl label="並べ替えの項目">
                <Select
                  name="sort"
                  options={sortOptions(userScoped)}
                  value={draft.sort}
                  onChangeValue={(v) => update("sort", v as ActivitySearchParams["sort"])}
                />
              </FormControl>
              <FormControl label="順序">
                <Select
                  name="order"
                  options={orderOptions}
                  value={draft.order}
                  onChangeValue={(v) => update("order", v as "asc" | "desc")}
                />
              </FormControl>
            </Cluster>
          </Stack>
        </details>
        <Cluster gap={1}>
          <Button type="submit" variant="primary" size="S">
            検索
          </Button>
          <Button type="button" size="S" onClick={reset}>
            条件をクリア
          </Button>
        </Cluster>
      </Stack>
    </form>
  );
};

export default ActivitySearchForm;
