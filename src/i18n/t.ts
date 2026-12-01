/**
 * 画面の言語の切り替え(多言語対応)の中心。
 *
 *  - 画面の文言は、コードに書いた日本語を原文(キー)として t("日本語") で包む。差し込みは t("{p0}件", 3) の形。
 *  - 日本語のときは、そのまま表示する。それ以外の言語では、サーバー(/api/i18n/translate → DeepL)で翻訳する。
 *    翻訳が届くまでは日本語で表示し、届いたら画面全体を描き直す(useI18nRevision)。
 *  - 利用者が入力した文章(商品名・説明・メッセージなど)は、userText() / <UserText> で表示する。
 *    非表示語の変換(「**」)をサーバーで行うため、変換が済むまで表示を隠す。
 *  - 翻訳ルール(用語・翻訳しない語・非表示語・自動翻訳を禁止するページ)の判定は、すべてサーバーが行う。
 *
 * このファイルは、通信や画面のライブラリに依存しない(通信は setTransport で渡す)。テストしやすくするため。
 */
import { DEFAULT_LANG, isLangCode, localeOf, type LangCode } from "./languages";
import { matchPage, normalizePath } from "./pages";

export type Kind = "ui" | "user";

export type TranslateRequest = {
  lang: LangCode;
  path: string;
  items: { text: string; kind: Kind }[];
};
export type TranslateResponse = {
  results: { text: string; source: string }[];
  rules_version: number;
  reason?: string;
};
export type I18nConfig = {
  enabled: boolean;
  default: string;
  languages: { code: string; label: string }[];
  rules_version: number;
  no_auto_pages?: string[];
  hidden_langs?: string[];
};
export type Transport = {
  translate: (req: TranslateRequest) => Promise<TranslateResponse>;
  config: () => Promise<I18nConfig>;
};

// ---- 状態 ----

const STORAGE_LANG = "flea.lang";
const STORAGE_CACHE = "flea.i18n.v1.";
const MAX_ITEMS = 100; // サーバーの1回の上限と同じ
const MAX_CHARS = 28000;
const MAX_TEXT = 5000;
const FLUSH_DELAY_MS = 25;
const MAX_USER_ENTRIES = 2000;

type State = {
  lang: LangCode;
  enabled: boolean;
  rulesVersion: number | null;
  noAutoPages: string[];
  hiddenLangs: string[];
  configLoaded: boolean;
};

const state: State = {
  lang: DEFAULT_LANG,
  enabled: false,
  rulesVersion: null,
  noAutoPages: [],
  hiddenLangs: [],
  configLoaded: false,
};

let transport: Transport | null = null;
let revision = 0;
const listeners = new Set<() => void>();

/** 翻訳結果: キーは「言語 \0 範囲 \0 種類 \0 原文」 */
const dict = new Map<string, string>();
/** 翻訳後の文 → 原文(画面の文言のみ)。t() に、翻訳済みの文字列をもう一度渡しても、正しく扱うため。 */
const reverse = new Map<string, string>();
const pendingKeys = new Set<string>();
const blockedUntil: Partial<Record<LangCode, number>> = {};

type QueueEntry = { lang: LangCode; scope: string; path: string; kind: Kind; text: string; key: string };
let queue: QueueEntry[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let persistTimer: ReturnType<typeof setTimeout> | null = null;

const notify = (): void => {
  revision += 1;
  listeners.forEach((l) => l());
};

export const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getRevision = (): number => revision;

export const getLang = (): LangCode => state.lang;
export const isEnabled = (): boolean => state.enabled;
export const getLocale = (): string => localeOf(state.lang);

const storage = (): Storage | null => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

const currentPath = (): string =>
  typeof window === "undefined" ? "/" : normalizePath(window.location.pathname);

/** 自動翻訳を禁止するページか(画面側の判定。実際にDeepLを止めるのはサーバー) */
const isManualPage = (path: string): boolean => state.noAutoPages.some((p) => matchPage(p, path));

const scopeOf = (path: string): string => (isManualPage(path) ? `m:${path}` : "a");

const keyOf = (lang: LangCode, scope: string, kind: Kind, text: string): string =>
  `${lang}\u0000${scope}\u0000${kind}\u0000${text}`;

const JAPANESE = /[぀-ヿ㐀-鿿]/;

// ---- 設定の読み込み ----

const applyConfig = (cfg: I18nConfig): void => {
  state.enabled = cfg.enabled;
  state.noAutoPages = cfg.no_auto_pages ?? [];
  state.hiddenLangs = cfg.hidden_langs ?? [];
  const versionChanged = state.rulesVersion !== null && state.rulesVersion !== cfg.rules_version;
  if (versionChanged) clearTranslations();
  state.rulesVersion = cfg.rules_version;
  state.configLoaded = true;
  if (state.lang !== DEFAULT_LANG && !cfg.enabled) {
    state.lang = DEFAULT_LANG; // 翻訳が使えないときは日本語に戻す
  }
  notify();
};

const clearTranslations = (): void => {
  dict.clear();
  reverse.clear();
  pendingKeys.clear();
  queue = [];
  const s = storage();
  try {
    if (s) {
      for (const l of ["en", "zh", "ko"]) s.removeItem(STORAGE_CACHE + l);
    }
  } catch {
    /* 保存できなくても動作には影響しない */
  }
};

/** 設定を読み込む。起動時と、定期的に呼ぶ。失敗しても日本語で動き続ける。 */
export const loadConfig = async (): Promise<void> => {
  if (!transport) return;
  try {
    applyConfig(await transport.config());
  } catch {
    // ネットワークの失敗など。言語の切り替えは出さず、日本語で表示する
    if (!state.configLoaded) {
      state.enabled = false;
      if (state.lang !== DEFAULT_LANG) state.lang = DEFAULT_LANG;
      notify();
    }
  }
};

export const setTransport = (tp: Transport | null): void => {
  transport = tp;
};

/** 保存してある言語・翻訳を読み込む(起動時に1回)。 */
export const restoreFromStorage = (): void => {
  const s = storage();
  if (!s) return;
  try {
    const saved = s.getItem(STORAGE_LANG);
    if (isLangCode(saved)) state.lang = saved;
  } catch {
    /* 無視 */
  }
  loadPersisted(state.lang);
};

type Persisted = { v: number; d: Record<string, string> };

const loadPersisted = (lang: LangCode): void => {
  if (lang === DEFAULT_LANG) return;
  const s = storage();
  if (!s) return;
  try {
    const raw = s.getItem(STORAGE_CACHE + lang);
    if (!raw) return;
    const p = JSON.parse(raw) as Persisted;
    if (typeof p?.v !== "number" || typeof p.d !== "object" || p.d === null) return;
    // ルールの版が違う(設定で変わった)ときは捨てる。版はサーバーの設定を受け取ってから確認する(applyConfig)
    if (state.rulesVersion !== null && state.rulesVersion !== p.v) return;
    if (state.rulesVersion === null) state.rulesVersion = p.v;
    for (const [src, tr] of Object.entries(p.d)) {
      if (typeof tr !== "string") continue;
      dict.set(keyOf(lang, "a", "ui", src), tr);
      if (tr !== src) reverse.set(tr, src);
    }
  } catch {
    /* 壊れた保存内容は使わない */
  }
};

const persistSoon = (): void => {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    const s = storage();
    if (!s || state.lang === DEFAULT_LANG || state.rulesVersion === null) return;
    const prefix = keyOf(state.lang, "a", "ui", "");
    const d: Record<string, string> = {};
    dict.forEach((value, key) => {
      if (key.startsWith(prefix)) d[key.slice(prefix.length)] = value;
    });
    try {
      const json = JSON.stringify({ v: state.rulesVersion, d } satisfies Persisted);
      if (json.length < 400_000) s.setItem(STORAGE_CACHE + state.lang, json);
    } catch {
      /* 容量超過など。次回は再翻訳するだけ */
    }
  }, 1000);
};

/** 表示言語を切り替える。翻訳が使えないときは何もしない(日本語のまま)。 */
export const setLang = (lang: LangCode): void => {
  if (!isLangCode(lang) || lang === state.lang) return;
  if (lang !== DEFAULT_LANG && !state.enabled) return;
  state.lang = lang;
  try {
    storage()?.setItem(STORAGE_LANG, lang);
  } catch {
    /* 無視 */
  }
  if (typeof document !== "undefined") document.documentElement.lang = lang;
  loadPersisted(lang);
  notify();
};

// ---- 画面の文言 ----

const PLACEHOLDER = /\{p(\d{1,2})\}/g;

/** 差し込み位置({p0} など)に値を入れる */
export const interpolate = (text: string, args: readonly unknown[]): string =>
  args.length === 0
    ? text
    : text.replace(PLACEHOLDER, (m, i: string) => {
        const v = args[Number(i)];
        return v === undefined || v === null ? "" : String(v);
      });

const blocked = (lang: LangCode): boolean => (blockedUntil[lang] ?? 0) > Date.now();

const enqueue = (kind: Kind, text: string): void => {
  if (!transport || text.length > MAX_TEXT) return;
  const lang = state.lang;
  const path = currentPath();
  const scope = scopeOf(path);
  const key = keyOf(lang, scope, kind, text);
  if (dict.has(key) || pendingKeys.has(key) || blocked(lang)) return;
  pendingKeys.add(key);
  queue.push({ lang, scope, path, kind, text, key });
  if (!flushTimer) flushTimer = setTimeout(() => void flush(), FLUSH_DELAY_MS);
};

/**
 * 画面の文言を、いまの表示言語にして返す。
 * 原文は日本語。差し込みは「{p0}」「{p1}」で書き、値を後ろの引数に渡す(例: t("{p0}件の商品", count))。
 * 翻訳が届くまでは日本語を返し、届いたら画面が描き直される。
 * すでに翻訳された文字列を渡しても、原文に戻してから翻訳し直す(言語を切り替えても、保持していたメッセージが追従する)。
 */
export const t = (text: string, ...args: unknown[]): string => {
  if (!text) return text;
  const source = reverse.get(text) ?? text;
  if (state.lang === DEFAULT_LANG) return interpolate(source, args);
  const hit = dict.get(keyOf(state.lang, scopeOf(currentPath()), "ui", source));
  if (hit !== undefined) return interpolate(hit, args);
  if (JAPANESE.test(source)) enqueue("ui", source);
  return interpolate(source, args);
};

/**
 * 保持しているメッセージ(エラー文・案内文)を表示するときに使う。文字列・文字列の配列・なし のどれでも渡せる。
 * (画面の文言として定義された日本語を想定。利用者の入力には使わない)
 */
export function tm<T extends string | readonly string[] | null | undefined>(value: T): T {
  if (typeof value === "string") return t(value) as T;
  if (Array.isArray(value)) return value.map((v: string) => t(v)) as unknown as T;
  return value;
}

/** 選択肢(label が日本語のもの)の表示名を、いまの表示言語にする。 */
export const tOptions = <T extends { label: string }>(options: readonly T[]): T[] =>
  options.map((o) => ({ ...o, label: t(o.label) }));

// ---- 利用者が入力した文章 ----

/** 日本語表示でも、サーバーで非表示語の変換が必要か */
const needsServerForUser = (): boolean =>
  state.lang !== DEFAULT_LANG || state.hiddenLangs.length > 0;

/**
 * 利用者が入力した文章(商品名・説明・メッセージなど)を、表示用にして返す。
 * ready が false の間は、変換(非表示語の「**」・翻訳)が済んでいないので、表示を隠すこと(<UserText>)。
 */
export const userText = (text: string | null | undefined): { text: string; ready: boolean } => {
  const value = text ?? "";
  if (value.trim() === "" || !needsServerForUser() || !transport || value.length > MAX_TEXT) {
    return { text: value, ready: true };
  }
  const key = keyOf(state.lang, scopeOf(currentPath()), "user", value);
  const hit = dict.get(key);
  if (hit !== undefined) return { text: hit, ready: true };
  if (blocked(state.lang)) return { text: value, ready: true };
  enqueue("user", value);
  return { text: value, ready: false };
};

/** 属性(alt・titleなど)に使う、文字列だけの版。変換が済むまでは空文字にする(非表示語を見せないため)。 */
export const userString = (text: string | null | undefined): string => {
  const r = userText(text);
  return r.ready ? r.text : "";
};

// ---- サーバーへの問い合わせ ----

const pruneUserEntries = (): void => {
  let n = 0;
  dict.forEach((_v, k) => {
    if (k.split("\u0000")[2] === "user") n += 1;
  });
  if (n <= MAX_USER_ENTRIES) return;
  for (const k of Array.from(dict.keys())) {
    if (k.split("\u0000")[2] === "user") dict.delete(k);
  }
};

const flush = async (): Promise<void> => {
  flushTimer = null;
  const tp = transport;
  const batch = queue;
  queue = [];
  if (!tp || batch.length === 0) return;

  // 言語とページごとにまとめ、件数・文字数の上限で分ける
  const groups = new Map<string, QueueEntry[]>();
  for (const e of batch) {
    const g = `${e.lang}\u0000${e.path}`;
    const list = groups.get(g);
    if (list) list.push(e);
    else groups.set(g, [e]);
  }
  const chunks: QueueEntry[][] = [];
  groups.forEach((list) => {
    let cur: QueueEntry[] = [];
    let chars = 0;
    for (const e of list) {
      if (cur.length >= MAX_ITEMS || (cur.length > 0 && chars + e.text.length > MAX_CHARS)) {
        chunks.push(cur);
        cur = [];
        chars = 0;
      }
      cur.push(e);
      chars += e.text.length;
    }
    if (cur.length > 0) chunks.push(cur);
  });

  await Promise.all(chunks.map((chunk) => sendChunk(tp, chunk)));
};

const sendChunk = async (tp: Transport, chunk: QueueEntry[]): Promise<void> => {
  const { lang, path } = chunk[0];
  let changed = false;
  try {
    const res = await tp.translate({ lang, path, items: chunk.map((e) => ({ text: e.text, kind: e.kind })) });
    if (res.results.length !== chunk.length) throw new Error("unexpected response");

    if (state.rulesVersion !== null && res.rules_version !== state.rulesVersion) {
      // 管理画面でルールが変わった。保持していた翻訳は使えないので捨てて、設定を読み直す
      clearTranslations();
      state.rulesVersion = res.rules_version;
      void loadConfig();
      changed = true;
    } else if (state.rulesVersion === null) {
      state.rulesVersion = res.rules_version;
    }

    if (res.reason === "disabled") {
      state.enabled = false;
      if (state.lang !== DEFAULT_LANG) state.lang = DEFAULT_LANG;
      changed = true;
    } else if (res.reason === "unavailable" || res.reason === "limit") {
      // 一時的に翻訳できない(DeepLの障害・上限)。日本語のまま表示し、しばらくは問い合わせない
      blockedUntil[lang] = Date.now() + (res.reason === "limit" ? 10 * 60_000 : 60_000);
    } else {
      chunk.forEach((e, i) => {
        const r = res.results[i];
        // 自動翻訳を禁止したページの結果(確認済みの翻訳か原文)は、そのページだけの結果として保存する
        const scope = res.reason === "manual_only" ? `m:${normalizePath(path)}` : e.scope;
        dict.set(keyOf(lang, scope, e.kind, e.text), r.text);
        if (e.kind === "ui" && r.text !== e.text && scope === "a") reverse.set(r.text, e.text);
        changed = true;
      });
      if (res.reason === "manual_only") void loadConfig(); // 画面の判定が古い可能性があるので、設定を読み直す
      pruneUserEntries();
      persistSoon();
    }
  } catch {
    blockedUntil[lang] = Date.now() + 30_000; // 通信の失敗。少し間をあけてやり直す
    changed = true; // 隠していた利用者の文章を、原文で表示する(userText の blocked 判定)
  } finally {
    chunk.forEach((e) => pendingKeys.delete(e.key));
  }
  if (changed) notify();
};

/** テスト用: 状態を初期化する */
export const __resetForTest = (): void => {
  state.lang = DEFAULT_LANG;
  state.enabled = false;
  state.rulesVersion = null;
  state.noAutoPages = [];
  state.hiddenLangs = [];
  state.configLoaded = false;
  dict.clear();
  reverse.clear();
  pendingKeys.clear();
  queue = [];
  Object.keys(blockedUntil).forEach((k) => delete blockedUntil[k as LangCode]);
  transport = null;
  revision = 0;
  listeners.clear();
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = null;
};

/** テスト用: 設定を直接反映する */
export const __applyConfigForTest = applyConfig;
