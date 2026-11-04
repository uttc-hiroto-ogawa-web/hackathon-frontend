import {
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
