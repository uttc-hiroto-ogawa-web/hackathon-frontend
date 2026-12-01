import { __applyConfigForTest, __resetForTest, getLang, setLang, setTransport, t, tm, userText } from "./t";
import { matchPage } from "./pages";
import type { TranslateRequest, TranslateResponse } from "./t";

const flushTimers = () => new Promise((r) => setTimeout(r, 80));

const baseConfig = { enabled: true, default: "ja", languages: [], rules_version: 1, no_auto_pages: [] as string[], hidden_langs: [] as string[] };

const fake = (reason?: string) => {
  const calls: TranslateRequest[] = [];
  const transport = {
    config: async () => baseConfig,
    translate: async (req: TranslateRequest): Promise<TranslateResponse> => {
      calls.push(req);
      return {
        rules_version: 1,
        reason,
        results: req.items.map((i) => ({ text: `[${req.lang}]${i.text}`, source: "deepl" })),
      };
    },
  };
  return { calls, transport };
};

describe("t()", () => {
  beforeEach(() => __resetForTest());

  it("日本語のときはそのまま返し、差し込みだけ行う", () => {
    expect(t("商品一覧")).toBe("商品一覧");
    expect(t("{p0}件の商品", 3)).toBe("3件の商品");
    expect(t("{p0}は{p1}円", "本", 100)).toBe("本は100円");
  });

  it("他の言語では、翻訳が届くまで日本語・届いたら翻訳を返す(1回のまとめて問い合わせ)", async () => {
    const { calls, transport } = fake();
    setTransport(transport);
    __applyConfigForTest(baseConfig);
    setLang("en");
    expect(getLang()).toBe("en");
    expect(t("商品一覧")).toBe("商品一覧");
    expect(t("出品する")).toBe("出品する");
    expect(t("商品一覧")).toBe("商品一覧"); // 問い合わせ中の重複は送らない
    await flushTimers();
    expect(calls.length).toBe(1);
    expect(calls[0].items.length).toBe(2);
    expect(t("商品一覧")).toBe("[en]商品一覧");
    expect(t("{p0}件", 5)).toBe("5件"); // 未取得
  });

  it("翻訳済みの文字列をもう一度渡しても、原文に戻してから扱う", async () => {
    const { transport } = fake();
    setTransport(transport);
    __applyConfigForTest(baseConfig);
    setLang("en");
    t("保存しました");
    await flushTimers();
    const translated = t("保存しました");
    expect(translated).toBe("[en]保存しました");
    expect(t(translated)).toBe("[en]保存しました"); // 二重に翻訳しない
    setLang("ko");
    expect(t(translated)).toBe(translated.replace("[en]", "")); // 言語を変えると原文に戻る(韓国語は未取得)
  });

  it("tm は文字列・配列・なしを扱える", () => {
    expect(tm(undefined)).toBe(undefined);
    expect(tm(["あ", "い"])).toEqual(["あ", "い"]);
    expect(tm("う")).toBe("う");
  });

  it("日本語を含まない文字列は問い合わせない", async () => {
    const { calls, transport } = fake();
    setTransport(transport);
    __applyConfigForTest(baseConfig);
    setLang("en");
    t("OK");
    t("99+");
    await flushTimers();
    expect(calls.length).toBe(0);
  });

  it("翻訳が無効な設定では、言語を切り替えられない", () => {
    __applyConfigForTest({ ...baseConfig, enabled: false });
    setLang("en");
    expect(getLang()).toBe("ja");
  });

  it("DeepLが使えない(unavailable)ときは日本語のまま、しばらく問い合わせない", async () => {
    const { calls, transport } = fake("unavailable");
    setTransport(transport);
    __applyConfigForTest(baseConfig);
    setLang("en");
    t("商品一覧");
    await flushTimers();
    expect(t("商品一覧")).toBe("商品一覧");
    t("別の文言");
    await flushTimers();
    expect(calls.length).toBe(1);
  });

  it("ルールの版が変わったら、保持していた翻訳を捨てる", async () => {
    const { transport } = fake();
    setTransport({
      ...transport,
      translate: async (req) => ({ ...(await transport.translate(req)), rules_version: 2 }),
    });
    __applyConfigForTest(baseConfig);
    setLang("en");
    t("商品一覧");
    await flushTimers();
    // 版が違う応答を受け取ったので、保持していた翻訳は残っていない
    expect(t("商品一覧")).toBe("商品一覧");
  });
});

describe("userText()", () => {
  beforeEach(() => __resetForTest());

  it("日本語で非表示語が無ければ、問い合わせずそのまま", () => {
    const { calls, transport } = fake();
    setTransport(transport);
    __applyConfigForTest(baseConfig);
    expect(userText("こんにちは")).toEqual({ text: "こんにちは", ready: true });
    expect(calls.length).toBe(0);
  });

  it("日本語でも非表示語が登録されていれば、サーバーで変換するまで隠す", async () => {
    const { calls, transport } = fake();
    setTransport(transport);
    __applyConfigForTest({ ...baseConfig, hidden_langs: ["ja"] });
    expect(userText("これは禁止語")).toEqual({ text: "これは禁止語", ready: false });
    await flushTimers();
    expect(calls[0].items[0].kind).toBe("user");
    expect(userText("これは禁止語").ready).toBe(true);
  });

  it("通信に失敗したら、原文を表示する(隠し続けない)", async () => {
    setTransport({
      config: async () => baseConfig,
      translate: async () => {
        throw new Error("network");
      },
    });
    __applyConfigForTest({ ...baseConfig, hidden_langs: ["ja"] });
    userText("本文");
    await flushTimers();
    expect(userText("本文")).toEqual({ text: "本文", ready: true });
  });

  it("空の文章・長すぎる文章は問い合わせない", () => {
    const { calls, transport } = fake();
    setTransport(transport);
    __applyConfigForTest({ ...baseConfig, hidden_langs: ["ja"] });
    expect(userText("  ").ready).toBe(true);
    expect(userText(null).ready).toBe(true);
    expect(userText("あ".repeat(5001)).ready).toBe(true);
    expect(calls.length).toBe(0);
  });
});

describe("自動翻訳を禁止するページ", () => {
  beforeEach(() => __resetForTest());

  it("matchPage はサーバーと同じ規則", () => {
    expect(matchPage("/terms", "/terms/")).toBe(true);
    expect(matchPage("/terms/*", "/terms")).toBe(true);
    expect(matchPage("/terms/*", "/termsx")).toBe(false);
    expect(matchPage("/products/:id", "/products/12")).toBe(true);
    expect(matchPage("/products/:id", "/products")).toBe(false);
    expect(matchPage("/", "/a")).toBe(false);
  });
});
