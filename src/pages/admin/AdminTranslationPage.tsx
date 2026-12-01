import { FC, useEffect, useMemo, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Select, Stack, Text, Textarea } from "smarthr-ui";
import {
  deleteManualTranslation,
  fetchTranslation,
  resyncTranslation,
  saveManualTranslation,
  saveTranslationPages,
  saveTranslationRules,
} from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import { useAdmin } from "../../components/admin/AdminLayout";
import { Loading } from "../../components/common/Loading";
import { useUnsavedGuard } from "../../hooks/useUnsavedGuard";
import type { TranslationKind, TranslationOverview, TranslationRuleInput } from "../../types/admin";

// 入力の検証は利便性のため。最終的な検証は必ずサーバーで行われる(バックエンドと同じ上限)。
// 画面への出力はReactが自動でエスケープする(dangerouslySetInnerHTMLは使わない)。
// eslint-disable-next-line no-control-regex
const BAD_CHARS = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/;
const MAX_RULES = 2000;
const MAX_PAGES = 100;
const MAX_MANUAL_RUNES = 5000;
const PATTERN_RE = /^\/[A-Za-z0-9_\-./:*]*$/;

const runes = (s: string) => Array.from(s).length;

type KindInfo = {
  kind: TranslationKind;
  title: string;
  help: string;
  sourceLabel: string;
  targetLabel?: string;
  /** 言語の選択肢(term/instruction は日本語以外、hidden は全言語、keep は不要) */
  langs: "target" | "all" | "none";
  maxSource: number;
  minSource: number;
  maxTarget: number;
  multilineTarget?: boolean;
};

const KINDS: KindInfo[] = [
  {
    kind: "term",
    title: "特定の語の翻訳(用語集)",
    help: "「この語は、この訳にする」を、翻訳先の言語ごとに登録します。同じ語を別の言語に登録することもできます。DeepLの用語集に反映されます。",
    sourceLabel: "日本語の語",
    targetLabel: "訳",
    langs: "target",
    minSource: 1,
    maxSource: 100,
    maxTarget: 100,
  },
  {
    kind: "keep",
    title: "翻訳しない語",
    help: "ブランド名・商品名など、翻訳せずにそのまま表示する語です。すべての言語に適用されます。サーバー側のプログラムで保護するので、DeepLのプランに関係なく動作します。",
    sourceLabel: "語",
    langs: "none",
    minSource: 1,
    maxSource: 100,
    maxTarget: 0,
  },
  {
    kind: "hidden",
    title: "非表示語",
    help: "入力はできますが、表示するときに「**」へ置き換える語です(差別的な表現など)。AIではなくプログラムで判定し、DeepLに渡す前と、翻訳の結果の両方で置き換えます。言語ごとに登録してください(全角・半角、ひらがな・カタカナ、大文字・小文字の違いは区別しません)。",
    sourceLabel: "語(2〜50文字)",
    langs: "all",
    minSource: 2,
    maxSource: 50,
    maxTarget: 0,
  },
  {
    kind: "instruction",
    title: "カスタムルール(文体・表現の指示)",
    help: "DeepLのカスタムルールに登録する指示です(例: 見出し「敬語」/ 指示「丁寧な表現にする」)。DeepL Proのプランが必要です。無料プランでは反映されません。",
    sourceLabel: "見出し",
    targetLabel: "指示",
    langs: "target",
    minSource: 1,
    maxSource: 50,
    maxTarget: 300,
    multilineTarget: false,
  },
];

const ruleKey = (r: TranslationRuleInput) => `${r.kind}\u0000${r.lang}\u0000${r.source}`;

const validateRule = (r: TranslationRuleInput, info: KindInfo): string | null => {
  const src = r.source.trim();
  const tgt = r.target.trim();
  const n = runes(src);
  if (n < info.minSource || n > info.maxSource) {
    return `${info.sourceLabel}は${info.minSource}〜${info.maxSource}文字で入力してください。`;
  }
  if (BAD_CHARS.test(src) || BAD_CHARS.test(tgt)) return "改行・タブ・制御文字・見えない文字は使えません。";
  if (info.maxTarget > 0) {
    const m = runes(tgt);
    if (m < 1 || m > info.maxTarget) return `${info.targetLabel}は1〜${info.maxTarget}文字で入力してください。`;
  }
  return null;
};

/** 翻訳ルールの種類ごとの編集欄 */
const RuleSection: FC<{
  info: KindInfo;
  rules: TranslationRuleInput[];
  languages: { code: string; label: string }[];
  canEdit: boolean;
  onChange: (rules: TranslationRuleInput[]) => void;
}> = ({ info, rules, languages, canEdit, onChange }) => {
  const langOptions = useMemo(
    () =>
      (info.langs === "target" ? languages.filter((l) => l.code !== "ja") : languages).map((l) => ({
        value: l.code,
        label: l.label,
      })),
    [info.langs, languages],
  );
  const defaultLang = info.langs === "none" ? "*" : (langOptions[0]?.value ?? "en");
  const mine = rules.map((r, index) => ({ r, index })).filter((x) => x.r.kind === info.kind);

  const update = (index: number, patch: Partial<TranslationRuleInput>) =>
    onChange(rules.map((r, i) => (i === index ? { ...r, ...patch } : r)));

  return (
    <Stack gap={1}>
      <h3 className="admin-h3">{info.title}</h3>
      <Text size="S" color="TEXT_GREY">
        {info.help}
      </Text>
      {mine.length === 0 && <Text size="S">登録されていません。</Text>}
      {mine.map(({ r, index }) => {
        const problem = validateRule(r, info);
        return (
          <Stack key={index} gap={0.5}>
            <Cluster gap={1} align="flex-end">
              {info.langs !== "none" && (
                <FormControl label={info.kind === "hidden" ? "言語" : "翻訳先"}>
                  <Select
                    name={`lang-${index}`}
                    options={langOptions}
                    value={r.lang}
                    disabled={!canEdit}
                    onChangeValue={(v) => update(index, { lang: v })}
                  />
                </FormControl>
              )}
              <FormControl label={info.sourceLabel}>
                <Input
                  name={`source-${index}`}
                  value={r.source}
                  maxLength={info.maxSource}
                  readOnly={!canEdit}
                  onChange={(e) => update(index, { source: e.target.value })}
                />
              </FormControl>
              {info.targetLabel && (
                <FormControl label={info.targetLabel}>
                  <Input
                    name={`target-${index}`}
                    value={r.target}
                    maxLength={info.maxTarget}
                    readOnly={!canEdit}
                    onChange={(e) => update(index, { target: e.target.value })}
                  />
                </FormControl>
              )}
              {canEdit && (
                <Button size="S" variant="secondary" onClick={() => onChange(rules.filter((_, i) => i !== index))}>
                  削除
                </Button>
              )}
            </Cluster>
            {problem && (
              <ResponseMessage status="error">
                {problem}
              </ResponseMessage>
            )}
          </Stack>
        );
      })}
      {canEdit && (
        <div>
          <Button
            size="S"
            variant="secondary"
            disabled={rules.length >= MAX_RULES}
            onClick={() => onChange([...rules, { kind: info.kind, lang: defaultLang, source: "", target: "" }])}
          >
            追加
          </Button>
        </div>
      )}
    </Stack>
  );
};

/** 翻訳設定(閲覧は管理者全員、変更は管理運用者のみ)。ルール・禁止ページは「保存」を押すまで反映されない */
export const AdminTranslationPage: FC = () => {
  const { canEdit, runSensitive } = useAdmin();
  const [ov, setOv] = useState<TranslationOverview | null>(null);
  const [rules, setRules] = useState<TranslationRuleInput[]>([]);
  const [pagesText, setPagesText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // 確認済みの翻訳の入力欄
  const [mScope, setMScope] = useState("/terms");
  const [mLang, setMLang] = useState("en");
  const [mSource, setMSource] = useState("");
  const [mTranslated, setMTranslated] = useState("");

  const apply = (o: TranslationOverview, resetDrafts: "rules" | "pages" | "all" | "none") => {
    setOv(o);
    if (resetDrafts === "rules" || resetDrafts === "all") {
      setRules(o.rules.map((r) => ({ kind: r.kind, lang: r.lang, source: r.source, target: r.target })));
    }
    if (resetDrafts === "pages" || resetDrafts === "all") setPagesText(o.pages.join("\n"));
  };

  useEffect(() => {
    fetchTranslation()
      .then((o) => apply(o, "all"))
      .catch((e) => setError(getApiErrorMessage(e, "翻訳設定を取得できませんでした。")));
  }, []);

  const savedRules = useMemo(
    () => (ov ? ov.rules.map((r) => `${r.kind}|${r.lang}|${r.source}|${r.target}`).join("\n") : ""),
    [ov],
  );
  const draftRules = rules.map((r) => `${r.kind}|${r.lang}|${r.source.trim()}|${r.target.trim()}`).join("\n");
  const rulesDirty = ov !== null && savedRules !== draftRules;
  const draftPages = pagesText
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  const pagesDirty = ov !== null && ov.pages.join("\n") !== draftPages.join("\n");
  useUnsavedGuard(rulesDirty || pagesDirty);

  const rulesProblem = useMemo(() => {
    if (rules.length > MAX_RULES) return `ルールは合計${MAX_RULES}件までです。`;
    const seen = new Set<string>();
    for (const r of rules) {
      const info = KINDS.find((k) => k.kind === r.kind);
      if (!info) return "ルールの種類が正しくありません。";
      const p = validateRule(r, info);
      if (p) return `${info.title}: ${p}`;
      const key = ruleKey({ ...r, source: r.source.trim().toLowerCase() });
      if (seen.has(key)) return `${info.title}: 「${r.source.trim()}」が重複しています。`;
      seen.add(key);
    }
    return null;
  }, [rules]);

  const pagesProblem = useMemo(() => {
    if (draftPages.length > MAX_PAGES) return `ページは${MAX_PAGES}件までです。`;
    for (const p of draftPages) {
      if (p.length > 100 || !PATTERN_RE.test(p)) {
        return `「${p}」は、ページの指定として正しくありません。「/」で始め、英数字と - _ . / : * だけで指定してください。`;
      }
    }
    return null;
  }, [draftPages]);

  const run = async (name: string, fn: () => Promise<TranslationOverview>, reset: "rules" | "pages" | "all" | "none", done: string) => {
    setBusy(name);
    setError(null);
    setNotice(null);
    try {
      const o = await runSensitive(fn);
      apply(o, reset);
      setNotice(done);
      return true;
    } catch (e) {
      setError(getApiErrorMessage(e, "保存できませんでした。"));
      return false;
    } finally {
      setBusy(null);
    }
  };

  const saveRules = () => {
    if (rulesProblem) return;
    const payload = rules.map((r) => ({ ...r, source: r.source.trim(), target: r.target.trim() }));
    void run("rules", () => saveTranslationRules(payload), "rules", "翻訳ルールを保存しました。");
  };

  const savePages = () => {
    if (pagesProblem) return;
    void run("pages", () => saveTranslationPages(draftPages), "pages", "自動翻訳を禁止するページを保存しました。");
  };

  const manualProblem = (() => {
    if (!PATTERN_RE.test(mScope) && mScope !== "*") return "ページは「/」で始まる指定か「*」(すべて)にしてください。";
    const a = runes(mSource.trim());
    const b = runes(mTranslated.trim());
    if (a < 1 || a > MAX_MANUAL_RUNES) return `原文は1〜${MAX_MANUAL_RUNES}文字で入力してください。`;
    if (b < 1 || b > MAX_MANUAL_RUNES * 2) return `訳文は1〜${MAX_MANUAL_RUNES * 2}文字で入力してください。`;
    // eslint-disable-next-line no-control-regex
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(mSource + mTranslated)) return "制御文字は使えません。";
    return null;
  })();

  const addManual = async () => {
    if (manualProblem) return;
    const ok = await run(
      "manual",
      () => saveManualTranslation({ scope: mScope, lang: mLang, source_text: mSource.trim(), translated_text: mTranslated.trim() }),
      "none",
      "確認済みの翻訳を登録しました。",
    );
    if (ok) {
      setMSource("");
      setMTranslated("");
    }
  };

  if (!ov && !error) return <Loading />;

  const languages = ov?.languages ?? [];
  const targetOptions = languages.filter((l) => l.code !== "ja").map((l) => ({ value: l.code, label: l.label }));
  const labelOf = (code: string) => languages.find((l) => l.code === code)?.label ?? code;

  return (
    <section aria-labelledby="tr-title">
      <Stack gap={2}>
        <Stack gap={1}>
          <h2 id="tr-title" className="admin-h2">
            翻訳設定
          </h2>
          <Text size="S" color="TEXT_GREY">
            サイトの表示言語の翻訳(DeepL)のルールを設定します。この管理画面は、翻訳されず日本語のままです。
            保存すると、利用者の画面に反映されます(利用者の端末では、最長で数分かかることがあります)。
          </Text>
        </Stack>
        {error && (
          <ResponseMessage status="error" role="alert">
            {error}
          </ResponseMessage>
        )}
        {notice && (
          <ResponseMessage status="success" role="status">
            {notice}
          </ResponseMessage>
        )}

        {ov && (
          <>
            <Stack gap={1}>
              <h3 className="admin-h3">DeepLとの連携状況</h3>
              <Text size="S">
                翻訳機能: <strong>{ov.enabled ? "有効" : "無効(DEEPL_API_KEYが未設定です)"}</strong>
                {" / "}カスタムルール: <strong>{ov.style_enabled ? "使用する(DEEPL_STYLE_RULES=true)" : "使用しない"}</strong>
              </Text>
              {ov.sync.applicable && (
                <>
                  <Text size="S">
                    用語集への反映: <strong>{ov.sync.ok ? "完了" : "未完了・失敗あり"}</strong>
                    {ov.sync.synced_at && <>(最終: {new Date(ov.sync.synced_at).toLocaleString("ja-JP")})</>}
                  </Text>
                  <Text size="S" color="TEXT_GREY">
                    反映済みの用語:{" "}
                    {targetOptions.map((l) => `${l.label} ${ov.sync.terms[l.value] ?? 0}件`).join(" / ")}
                    {ov.style_enabled &&
                      ` / 反映済みの指示: ${targetOptions.map((l) => `${l.label} ${ov.sync.instructions[l.value] ?? 0}件`).join(" / ")}`}
                  </Text>
                  {ov.sync.style_skipped && (
                    <Text size="S" color="TEXT_GREY">
                      カスタムルールは、DeepLのプランが対応していないため反映されませんでした(用語集・翻訳しない語・非表示語は有効です)。
                    </Text>
                  )}
                  {(ov.sync.errors ?? []).map((m, i) => (
                    <ResponseMessage key={i} status="error">
                      {m}
                    </ResponseMessage>
                  ))}
                  {canEdit && (
                    <div>
                      <Button
                        size="S"
                        variant="secondary"
                        loading={busy === "sync"}
                        onClick={() => void run("sync", resyncTranslation, "none", "DeepLへの反映をやり直しました。")}
                      >
                        DeepLへの反映をやり直す
                      </Button>
                    </div>
                  )}
                </>
              )}
            </Stack>

            {KINDS.map((info) => (
              <RuleSection key={info.kind} info={info} rules={rules} languages={languages} canEdit={canEdit} onChange={setRules} />
            ))}
            {canEdit ? (
              <Stack gap={0.5}>
                {rulesProblem && (
                  <ResponseMessage status="error">
                    {rulesProblem}
                  </ResponseMessage>
                )}
                <Cluster gap={1}>
                  <Button
                    variant="primary"
                    size="S"
                    disabled={!rulesDirty || rulesProblem !== null}
                    loading={busy === "rules"}
                    onClick={saveRules}
                  >
                    ルールを保存
                  </Button>
                  {rulesDirty && <Text size="S">未保存の変更があります。</Text>}
                </Cluster>
              </Stack>
            ) : (
              <Text size="S" color="TEXT_GREY">
                変更ができるのは管理運用者だけです。
              </Text>
            )}

            <Stack gap={1}>
              <h3 className="admin-h3">自動翻訳を禁止するページ</h3>
              <Text size="S" color="TEXT_GREY">
                1行に1ページ、「/」から始まるパスで指定します(例: /terms、/terms/*)。「*」は、その下のすべてのページを表します。
                これらのページでは、DeepLを使わず、下で登録した「確認済みの翻訳」だけを表示します(未登録の文は、日本語のまま表示されます)。
                商品詳細(/products/:id)は、利用者の入力を含むため、あらかじめ自動翻訳の禁止に含まれています。
              </Text>
              <Textarea
                name="pages"
                value={pagesText}
                rows={4}
                readOnly={!canEdit}
                aria-label="自動翻訳を禁止するページ"
                onChange={(e) => setPagesText(e.target.value)}
              />
              {pagesProblem && (
                <ResponseMessage status="error">
                  {pagesProblem}
                </ResponseMessage>
              )}
              {canEdit && (
                <Cluster gap={1}>
                  <Button
                    variant="primary"
                    size="S"
                    disabled={!pagesDirty || pagesProblem !== null}
                    loading={busy === "pages"}
                    onClick={savePages}
                  >
                    ページを保存
                  </Button>
                  {pagesDirty && <Text size="S">未保存の変更があります。</Text>}
                </Cluster>
              )}
            </Stack>

            <Stack gap={1}>
              <h3 className="admin-h3">確認済みの翻訳(人が確認した訳文)</h3>
              <Text size="S" color="TEXT_GREY">
                自動翻訳を禁止したページで表示する訳文です。原文は、画面に表示される日本語の文と完全に一致させてください(全角・半角などの細かな違いは同じものとして扱います)。ページに「*」を指定すると、すべての禁止ページで使われます。
              </Text>
              {canEdit && (
                <Stack gap={1}>
                  <Cluster gap={1} align="flex-end">
                    <FormControl label="ページ">
                      <Input name="m-scope" value={mScope} maxLength={100} onChange={(e) => setMScope(e.target.value)} />
                    </FormControl>
                    <FormControl label="言語">
                      <Select name="m-lang" options={targetOptions} value={mLang} onChangeValue={setMLang} />
                    </FormControl>
                  </Cluster>
                  <FormControl label="原文(日本語)">
                    <Textarea name="m-source" value={mSource} rows={3} onChange={(e) => setMSource(e.target.value)} />
                  </FormControl>
                  <FormControl label="訳文">
                    <Textarea name="m-translated" value={mTranslated} rows={3} onChange={(e) => setMTranslated(e.target.value)} />
                  </FormControl>
                  {manualProblem && mSource !== "" && (
                    <ResponseMessage status="error">
                      {manualProblem}
                    </ResponseMessage>
                  )}
                  <div>
                    <Button
                      variant="primary"
                      size="S"
                      disabled={manualProblem !== null}
                      loading={busy === "manual"}
                      onClick={() => void addManual()}
                    >
                      登録
                    </Button>
                  </div>
                </Stack>
              )}
              {ov.manual.length === 0 ? (
                <Text size="S">登録されていません。</Text>
              ) : (
                <Stack gap={1}>
                  <Text size="S" color="TEXT_GREY">
                    登録数: {ov.manual_total}件(新しい順に最大{ov.manual.length}件を表示)
                  </Text>
                  {ov.manual.map((m) => (
                    <div key={m.id} className="admin-card">
                      <Text size="S" color="TEXT_GREY">
                        {m.scope} / {labelOf(m.lang)}
                      </Text>
                      <Text>{m.source_text}</Text>
                      <Text>→ {m.translated_text}</Text>
                      {canEdit && (
                        <Button
                          size="S"
                          variant="secondary"
                          loading={busy === `del-${m.id}`}
                          onClick={() => {
                            if (window.confirm("この確認済みの翻訳を削除します。よろしいですか?")) {
                              void run(`del-${m.id}`, () => deleteManualTranslation(m.id), "none", "削除しました。");
                            }
                          }}
                        >
                          削除
                        </Button>
                      )}
                    </div>
                  ))}
                </Stack>
              )}
            </Stack>
          </>
        )}
      </Stack>
    </section>
  );
};

export default AdminTranslationPage;
