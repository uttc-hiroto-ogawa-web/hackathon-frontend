import { FC } from "react";
import { FormControl, Input, Select } from "smarthr-ui";
import {
  ageOptions,
  MESSAGES,
  type ProfileFormErrors,
  type ProfileFormValues,
} from "../../utils/validation";
import { t, tm } from "../../i18n/t";

type Props = {
  values: ProfileFormValues;
  errors: ProfileFormErrors;
  onChange: (field: keyof ProfileFormValues, value: string) => void;
};

/** 新規登録で入力するプロフィール項目(メール/パスワード登録・Google登録で共通) */
export const ProfileFields: FC<Props> = ({ values, errors, onChange }) => (
  <>
    <FormControl
      label={t("ユーザー名（必須）")}
      helpMessage={tm(MESSAGES.username)}
      errorMessages={tm(errors.username)}
    >
      <Input
        name="username"
        width="100%"
        value={values.username}
        autoComplete="username"
        maxLength={10}
        error={Boolean(errors.username)}
        onChange={(e) => onChange("username", e.target.value)}
      />
    </FormControl>
    <FormControl label={t("名前（必須）")} errorMessages={tm(errors.name)}>
      <Input
        name="name"
        width="100%"
        value={values.name}
        autoComplete="name"
        maxLength={50}
        error={Boolean(errors.name)}
        onChange={(e) => onChange("name", e.target.value)}
      />
    </FormControl>
    <FormControl
      label={t("フリガナ（必須）")}
      helpMessage={t("全角カタカナで入力してください。")}
      errorMessages={tm(errors.furigana)}
    >
      <Input
        name="furigana"
        width="100%"
        value={values.furigana}
        maxLength={50}
        error={Boolean(errors.furigana)}
        onChange={(e) => onChange("furigana", e.target.value)}
      />
    </FormControl>
    <FormControl label={t("年齢（必須）")} errorMessages={tm(errors.age)}>
      <Select
        name="age"
        options={ageOptions()}
        value={values.age}
        error={Boolean(errors.age)}
        onChangeValue={(value) => onChange("age", value)}
      />
    </FormControl>
    <FormControl
      label={t("住所（必須）")}
      helpMessage={tm(MESSAGES.address)}
      errorMessages={tm(errors.address)}
    >
      <Input
        name="address"
        width="100%"
        value={values.address}
        autoComplete="street-address"
        maxLength={50}
        error={Boolean(errors.address)}
        onChange={(e) => onChange("address", e.target.value)}
      />
    </FormControl>
  </>
);

export default ProfileFields;
