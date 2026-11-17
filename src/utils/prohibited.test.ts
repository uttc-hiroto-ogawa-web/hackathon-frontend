import { containsProhibitedKeyword } from "./prohibited";

describe("containsProhibitedKeyword", () => {
  it("禁止キーワードを検出する", () => {
    expect(containsProhibitedKeyword("覚醒剤")).toBe(true);
    expect(containsProhibitedKeyword("ＭＤＭＡ")).toBe(true);
  });
  it("空白や記号による回避も検出する", () => {
    expect(containsProhibitedKeyword("大 麻")).toBe(true);
    expect(containsProhibitedKeyword("拳.銃")).toBe(true);
  });
  it("通常の商品名は検出しない", () => {
    expect(containsProhibitedKeyword("中古の本棚")).toBe(false);
    expect(containsProhibitedKeyword("")).toBe(false);
  });
});
