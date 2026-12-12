
import { t } from "../i18n/t";
// 入力バリデーション。バックエンド(backend/util/validation.go)と同じ規則。
// フロントのチェックは利便性のため。最終的な検証は必ずサーバー側で行われる。

// ユーザー名・住所で許可する文字(バックエンド backend/util/validation.go と同じ「許可リスト方式」)。
//   半角英数字と + - * @ / ひらがな U+3041〜U+3096 / カタカナ U+30A1〜U+30F6 と長音符 U+30FC(全角のみ。半角カナは不可) / 漢字 U+4E00〜U+9FFF と踊り字 U+3005
// 上記以外(< > & " ' ` \ 、制御文字、ゼロ幅文字、結合文字、全角記号、絵文字など)は構造上通らない。
// すべてBMP内なので、文字数はサーバー側(ルーン数)とも一致する。
const JAPANESE_CHARS = "\u3041-\u3096\u30A1-\u30F6\u30FC\u3005\u4E00-\u9FFF";
const USERNAME_RE = new RegExp(`^[A-Za-z0-9+\\-*@${JAPANESE_CHARS}]{1,10}$`);
// メールアドレスは「.」が無いと成立しないため、要件の許可文字に「.」のみ追加している
const EMAIL_CHARS_RE = /^[A-Za-z0-9+\-*@.]{1,254}$/;
// 長さの上限はRFC 5321/5322に合わせる(全体254文字・@より前64文字)。バックエンドと同じ。
const MAX_EMAIL_LENGTH = 254;
const MAX_EMAIL_LOCAL_PART = 64;
const EMAIL_FORMAT_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADDRESS_RE = new RegExp(`^[A-Za-z0-9+\\-*@${JAPANESE_CHARS}]{1,50}$`);
// フリガナ: 全角カタカナと長音符。姓と名の間に空白(半角・全角)を入れられる(前後の空白は不可)
const FURIGANA_RE = /^[ァ-ヶー 　]{1,50}$/;
const PASSWORD_CHARS_RE = /^[A-Za-z0-9+\-*@]{10,30}$/;
// 名前に使える文字: 印字できる文字(文字・結合記号・数字・句読点・記号。バックエンドの unicode.IsPrint と同じ範囲)と、
// 姓名の間の半角/全角空白。ゼロ幅スペース・双方向制御文字・制御文字・私用領域などの「見えない文字」は通さない。
// (正規表現のu/プロパティ指定をTypeScriptの対象バージョンに依存させないため、文字列から生成する)
const NAME_ALLOWED_RE = new RegExp("^[\\p{L}\\p{M}\\p{N}\\p{P}\\p{S} \\u3000]+$", "u");
// HTML/SQLで特別な意味を持つ記号
const NAME_FORBIDDEN_RE = /[<>&"'`\\]/;

/** メールアドレスとして最低限の形式(1つの@とドメインの.)と、RFCの長さ上限を満たすか */
export const isValidEmail = (email: string): boolean =>
  email.length <= MAX_EMAIL_LENGTH &&
  email.split("@").length === 2 &&
  email.split("@")[0].length <= MAX_EMAIL_LOCAL_PART &&
  EMAIL_FORMAT_RE.test(email);

/** 形式に加え、許可文字(半角英数字と + - * @ .)の要件を満たすか */
export const isValidEmailByPolicy = (email: string): boolean =>
  isValidEmail(email) && EMAIL_CHARS_RE.test(email);

export const isValidUsername = (value: string): boolean =>
  USERNAME_RE.test(value);

export const isValidAddress = (value: string): boolean =>
  ADDRESS_RE.test(value);

export const isValidFurigana = (value: string): boolean =>
  value.trim() === value && FURIGANA_RE.test(value);

/** 文字数(サロゲートペアの文字も1文字。バックエンドのルーン数と同じ数え方) */
export const charLength = (value: string): number => Array.from(value).length;

export const AGE_MIN = 10;
export const AGE_MAX = 150;

export const isValidAge = (age: number): boolean =>
  Number.isInteger(age) && age >= AGE_MIN && age <= AGE_MAX;

/** 年齢プルダウンの選択肢(先頭は未選択)。値は文字列で持つ。表示名は、呼ぶたびに、いまの表示言語になる */
export const ageOptions = (): { value: string; label: string }[] => [
  { value: "", label: t("選択してください") },
  ...Array.from({ length: AGE_MAX - AGE_MIN + 1 }, (_, i) => {
    const age = String(AGE_MIN + i);
    return { value: age, label: t("{p0}歳", age) };
  }),
];

/** 日本語表示での選択肢(テスト・値の確認用) */
export const AGE_OPTIONS = ageOptions();

export const isValidName = (value: string): boolean =>
  charLength(value) >= 1 &&
  charLength(value) <= 50 &&
  value.trim() === value &&
  NAME_ALLOWED_RE.test(value) &&
  !NAME_FORBIDDEN_RE.test(value);

/** 10〜30文字・許可文字のみ・英字/数字/記号のうち2種類以上 */
export const isValidPassword = (password: string): boolean => {
  if (!PASSWORD_CHARS_RE.test(password)) {
    return false;
  }
  const kinds = [
    /[A-Za-z]/.test(password),
    /[0-9]/.test(password),
    /[+\-*@]/.test(password),
  ].filter(Boolean).length;
  return kinds >= 2;
};

/** 出品価格の上限(円)。バックエンド usecase/product_usecase.go の maxPrice と一致させる */
export const MAX_LISTING_PRICE = 200_000;

export const isValidPrice = (price: number): boolean =>
  Number.isInteger(price) && price >= 1 && price <= MAX_LISTING_PRICE;

// ---- 画面から使う「エラー文言を返す」形式 ----

export const MESSAGES = {
  username: "半角英数字・ひらがな・カタカナ・漢字と + - * @ のみ、1〜10文字で入力してください。",
  email:
    "半角英数字と + - * @ . のみ、254文字以内のメールアドレスを入力してください。",
  emailFormat: "メールアドレスの形式が正しくありません。",
  password:
    "10〜30文字、半角英数字と + - * @ のみで、英字・数字・記号のうち2種類以上を使用してください。",
  name: "50文字以内で入力してください(< > & \" ' ` \\ と、見えない文字・制御文字は使用できません)。",
  furigana: "全角カタカナ(姓名の間の空白可)で50文字以内で入力してください。",
  age: "年齢を選択してください(10〜150歳)。",
  address: "半角英数字・ひらがな・カタカナ・漢字と + - * @ のみ、1〜50文字で入力してください。",
} as const;

export type ProfileFormValues = {
  username: string;
  name: string;
  furigana: string;
  age: string;
  address: string;
};

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>;

export const emptyProfileValues: ProfileFormValues = {
  username: "",
  name: "",
  furigana: "",
  age: "",
  address: "",
};

export const validateProfile = (values: ProfileFormValues): ProfileFormErrors => {
  const errors: ProfileFormErrors = {};
  if (!isValidUsername(values.username)) errors.username = MESSAGES.username;
  if (!isValidName(values.name)) errors.name = MESSAGES.name;
  if (!isValidFurigana(values.furigana)) errors.furigana = MESSAGES.furigana;
  if (!/^[0-9]{2,3}$/.test(values.age) || !isValidAge(Number(values.age))) {
    errors.age = MESSAGES.age;
  }
  if (!isValidAddress(values.address)) errors.address = MESSAGES.address;
  return errors;
};

export const validateEmailField = (email: string): string | undefined => {
  if (!isValidEmail(email)) return MESSAGES.emailFormat;
  if (!isValidEmailByPolicy(email)) return MESSAGES.email;
  return undefined;
};

export const validatePasswordField = (password: string): string | undefined =>
  isValidPassword(password) ? undefined : MESSAGES.password;

export const validateAddressField = (address: string): string | undefined =>
  isValidAddress(address) ? undefined : MESSAGES.address;

// ---- プロフィール画像(バックエンド usecase.DetectImage と同じ条件) ----
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

/** プロフィール画像として選んだファイルの確認。問題なければ undefined(最終判定はサーバーが中身で行う) */
export const validateAvatarFile = (file: { type: string; size: number }): string | undefined => {
  if (!AVATAR_TYPES.includes(file.type)) return t("画像はJPEG/PNG/GIF/WebPのみ使用できます。");
  if (file.size === 0) return t("画像ファイルが空です。");
  if (file.size > AVATAR_MAX_BYTES) return t("画像は5MB以下にしてください。");
  return undefined;
};

/** マイページで変更できる項目(ユーザー名・住所・年齢)の検証 */
export const validateEditableProfile = (
  values: Pick<ProfileFormValues, "username" | "address" | "age">,
): ProfileFormErrors => {
  const all = validateProfile({ ...emptyProfileValues, name: "x", furigana: t("ア"), ...values });
  const errors: ProfileFormErrors = {};
  if (all.username) errors.username = all.username;
  if (all.address) errors.address = all.address;
  if (all.age) errors.age = all.age;
  return errors;
};
