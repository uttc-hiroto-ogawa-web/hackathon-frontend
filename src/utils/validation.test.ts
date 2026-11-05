import {
  AGE_OPTIONS,
  isValidAddress,
  isValidAge,
  isValidEmailByPolicy,
  isValidFurigana,
  isValidName,
  isValidPassword,
  isValidPrice,
  isValidUsername,
  validateProfile,
} from "./validation";

describe("validation", () => {
  test("username", () => {
    expect(isValidUsername("a")).toBe(true);
    expect(isValidUsername("Abc+-*@123")).toBe(true);
    expect(isValidUsername("")).toBe(false);
    expect(isValidUsername("abcdefghijk")).toBe(false);
    expect(isValidUsername("a=b")).toBe(false);
    expect(isValidUsername("a b")).toBe(false);
  });

  test("username / address: ひらがな・漢字を許可し、危険な文字は通さない", () => {
    for (const ok of ["やまだ", "ヤマダタロウ", "ヴィクター", "山田太郎", "山田たろう1", "らーめん", "佐々木", "山田太郎花子一二三四"]) {
      expect(isValidUsername(ok)).toBe(true);
    }
    for (const ng of [
      "山田太郎花子一二三四五", // 11文字
      "ﾔﾏﾀﾞ", // 半角カナ
      "山田 太郎", // 半角スペース
      "山田　太郎", // 全角スペース
      "山田！", // 全角記号
      "山田😀", // 絵文字
      "山田\u200b", // ゼロ幅スペース
      "か\u3099", // 結合文字
      "山田<b>", // HTML
      "山田'or'1", // SQL
      '山田"x',
      "山田;--",
      "山田\n",
    ]) {
      expect(isValidUsername(ng)).toBe(false);
    }
    expect(isValidAddress("東京都渋谷区道玄坂1-2-3")).toBe(true);
    expect(isValidAddress("東京都渋谷区ヒカリエビル3F")).toBe(true);
    expect(isValidAddress("東".repeat(50))).toBe(true);
    expect(isValidAddress("東".repeat(51))).toBe(false);
    expect(isValidAddress("東京都 渋谷区")).toBe(false);
    expect(isValidAddress("東京都渋谷区<script>")).toBe(false);
    expect(isValidAddress("ﾋﾞﾙ")).toBe(false); // 半角カナは不可
  });

  test("age options: 10〜150 の選択肢だけを持つ", () => {
    expect(AGE_OPTIONS[0]).toEqual({ value: "", label: "選択してください" });
    expect(AGE_OPTIONS).toHaveLength(1 + 141);
    expect(AGE_OPTIONS[1].value).toBe("10");
    expect(AGE_OPTIONS[AGE_OPTIONS.length - 1].value).toBe("150");
  });

  test("email policy", () => {
    expect(isValidEmailByPolicy("a@b.co")).toBe(true);
    expect(isValidEmailByPolicy("abc")).toBe(false);
    expect(isValidEmailByPolicy("this-is-too-long-address@example.com")).toBe(false);
    expect(isValidEmailByPolicy("a=b@c.jp")).toBe(false);
  });

  test("password", () => {
    expect(isValidPassword("abcdefgh12")).toBe(true);
    expect(isValidPassword("abcdefghi*")).toBe(true);
    expect(isValidPassword("abcdefghij")).toBe(false); // 1種類のみ
    expect(isValidPassword("abc123")).toBe(false); // 短い
    expect(isValidPassword("a1".repeat(16))).toBe(false); // 長い
    expect(isValidPassword("abcdefgh12 ")).toBe(false);
  });

  test("age / address / furigana / name / price", () => {
    expect(isValidAge(10)).toBe(true);
    expect(isValidAge(9)).toBe(false);
    expect(isValidAge(150)).toBe(true);
    expect(isValidAge(151)).toBe(false);
    expect(isValidAddress("Tokyo-1-2-3")).toBe(true);
    expect(isValidAddress("Tokyo 1")).toBe(false);
    expect(isValidFurigana("ヤマダタロウ")).toBe(true);
    expect(isValidFurigana("やまだ")).toBe(false);
    expect(isValidName("山田 太郎")).toBe(true);
    expect(isValidName("<b>x</b>")).toBe(false);
    expect(isValidPrice(1)).toBe(true);
    expect(isValidPrice(0)).toBe(false);
    expect(isValidPrice(1.5)).toBe(false);
  });

  test("validateProfile collects errors per field", () => {
    const errors = validateProfile({
      username: "",
      name: "山田",
      furigana: "やまだ",
      age: "5",
      address: "a b",
    });
    expect(Object.keys(errors).sort()).toEqual(["address", "age", "furigana", "username"]);
  });
});
