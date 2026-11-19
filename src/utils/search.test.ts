import { defaultSearchParams } from "../types/search";
import { toQueryParams, validateSearchParams } from "./search";

describe("validateSearchParams", () => {
  it("何も入力していなくても有効(キーワードだけ・カテゴリだけでも検索できる)", () => {
    expect(validateSearchParams(defaultSearchParams)).toEqual({});
    expect(validateSearchParams({ ...defaultSearchParams, keyword: "本棚" })).toEqual({});
    expect(validateSearchParams({ ...defaultSearchParams, category: "book" })).toEqual({});
  });

  it("不正な入力を検出する", () => {
    expect(validateSearchParams({ ...defaultSearchParams, keyword: "あ".repeat(51) }).keyword).toBeDefined();
    expect(validateSearchParams({ ...defaultSearchParams, keyword: "a\u0000b" }).keyword).toBeDefined();
    expect(validateSearchParams({ ...defaultSearchParams, exclude: "a b c d e f" }).exclude).toBeDefined();
    expect(validateSearchParams({ ...defaultSearchParams, minPrice: "-1" }).minPrice).toBeDefined();
    expect(validateSearchParams({ ...defaultSearchParams, maxPrice: "1.5" }).maxPrice).toBeDefined();
    expect(
      validateSearchParams({ ...defaultSearchParams, minPrice: "500", maxPrice: "100" }).maxPrice,
    ).toBeDefined();
    expect(
      validateSearchParams({ ...defaultSearchParams, listedFrom: "2026-12-01", listedTo: "2026-11-01" }).listedTo,
    ).toBeDefined();
    expect(validateSearchParams({ ...defaultSearchParams, listedFrom: "2026/11/01" }).listedFrom).toBeDefined();
  });
});

describe("toQueryParams", () => {
  it("空の項目は送らず、既定は出品日時の降順", () => {
    const q = toQueryParams(defaultSearchParams);
    expect(q.keyword).toBeUndefined();
    expect(q.min_price).toBeUndefined();
    expect(q.sort).toBe("created_at");
    expect(q.order).toBe("desc");
  });

  it("入力を変換する", () => {
    const q = toQueryParams({
      ...defaultSearchParams,
      keyword: " 本棚 ",
      exclude: "傷 汚れ",
      conditions: ["new", "good"],
      minPrice: "100",
      sort: "price",
      order: "asc",
    });
    expect(q).toMatchObject({ keyword: "本棚", exclude: "傷 汚れ", condition: "new,good", min_price: "100", sort: "price", order: "asc" });
  });
});
