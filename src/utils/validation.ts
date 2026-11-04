// 入力バリデーション。バックエンド(backend/util/validation.go)と同じ規則。
// フロントのチェックは利便性のため。最終的な検証は必ずサーバー側で行われる。

const USERNAME_RE = /^[A-Za-z0-9+\-*@]{1,10}$/;
// メールアドレスは「.」が無いと成立しないため、要件の許可文字に「.」のみ追加している
const EMAIL_CHARS_RE = /^[A-Za-z0-9+\-*@.]{1,20}$/;
const EMAIL_FORMAT_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ADDRESS_RE = /^[A-Za-z0-9+\-*@]{1,50}$/;
const FURIGANA_RE = /^[ァ-ヶー]{1,50}$/;
const PASSWORD_CHARS_RE = /^[A-Za-z0-9+\-*@]{10,30}$/;
// eslint-disable-next-line no-control-regex
const NAME_FORBIDDEN_RE = /[\u0000-\u001f\u007f<>&"'`\\]/;

/** メールアドレスとして最低限の形式か(1つの@とドメインの.) */
export const isValidEmail = (email: string): boolean =>
  email.length <= 255 &&
  email.split("@").length === 2 &&
  EMAIL_FORMAT_RE.test(email);

/** 形式に加え、許可文字・1〜20文字の要件を満たすか */
export const isValidEmailByPolicy = (email: string): boolean =>
  isValidEmail(email) && EMAIL_CHARS_RE.test(email);

export const isValidUsername = (value: string): boolean =>
  USERNAME_RE.test(value);

export const isValidAddress = (value: string): boolean =>
  ADDRESS_RE.test(value);

export const isValidFurigana = (value: string): boolean =>
  FURIGANA_RE.test(value);

export const isValidAge = (age: number): boolean =>
  Number.isInteger(age) && age >= 10 && age <= 150;

export const isValidName = (value: string): boolean =>
  value.length >= 1 &&
  [...value].length <= 50 &&
  value.trim() === value &&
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

export const isValidPrice = (price: number): boolean =>
  Number.isInteger(price) && price >= 1 && price <= 10_000_000;

// ---- 画面から使う「エラー文言を返す」形式 ----

export const MESSAGES = {
  username: "半角英数字と + - * @ のみ、1〜10文字で入力してください。",
  email:
    "半角英数字と + - * @ . のみ、20文字以内のメールアドレスを入力してください。",
  emailFormat: "メールアドレスの形式が正しくありません。",
  password:
    "10〜30文字、半角英数字と + - * @ のみで、英字・数字・記号のうち2種類以上を使用してください。",
  name: "50文字以内で入力してください(< > & \" ' ` \\ は使用できません)。",
  furigana: "全角カタカナで50文字以内で入力してください。",
  age: "10〜150の整数で入力してください。",
  address: "半角英数字と + - * @ のみ、1〜50文字で入力してください。",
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
