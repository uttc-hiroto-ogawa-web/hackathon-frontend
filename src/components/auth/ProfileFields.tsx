import { FC } from "react";
import { FormControl, Input } from "smarthr-ui";
import {
  MESSAGES,
  type ProfileFormErrors,
  type ProfileFormValues,
} from "../../utils/validation";

type Props = {
  values: ProfileFormValues;
  errors: ProfileFormErrors;
  onChange: (field: keyof ProfileFormValues, value: string) => void;
};

/** 新規登録で入力するプロフィール項目(メール/パスワード登録・Google/Apple登録で共通) */
export const ProfileFields: FC<Props> = ({ values, errors, onChange }) => (
  <>
    <FormControl
      label="ユーザー名（必須）"
      helpMessage={MESSAGES.username}
      errorMessages={errors.username}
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
    <FormControl label="名前（必須）" errorMessages={errors.name}>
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
      label="フリガナ（必須）"
      helpMessage="全角カタカナで入力してください。"
      errorMessages={errors.furigana}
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
    <FormControl
      label="年齢（必須）"
      helpMessage="10〜150の半角数字で入力してください。"
      errorMessages={errors.age}
    >
      <Input
        name="age"
        type="text"
        inputMode="numeric"
        width="8rem"
        value={values.age}
        maxLength={3}
        error={Boolean(errors.age)}
        onChange={(e) => onChange("age", e.target.value)}
      />
    </FormControl>
    <FormControl
      label="住所（必須）"
      helpMessage={MESSAGES.address}
      errorMessages={errors.address}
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
