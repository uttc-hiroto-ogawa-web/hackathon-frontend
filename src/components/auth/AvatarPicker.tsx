import { FC, useEffect, useState } from "react";
import { FormControl } from "smarthr-ui";
import { Avatar } from "../common/Avatar";
import { validateAvatarFile } from "../../utils/validation";

type Props = {
  file: File | null;
  onChange: (file: File | null) => void;
};

/** 新規登録での、任意のプロフィール画像の選択(プレビュー付き) */
export const AvatarPicker: FC<Props> = ({ file, onChange }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <FormControl
      label="プロフィール画像（任意）"
      helpMessage="JPEG/PNG/GIF/WebP、5MB以下。登録後にマイページからも変更できます。"
      errorMessages={error}
    >
      <div className="avatar-picker">
        <Avatar url={preview} name="?" size={72} />
        <input
          type="file"
          name="avatar"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={(e) => {
            const selected = e.target.files?.[0] ?? null;
            if (selected) {
              const problem = validateAvatarFile(selected);
              if (problem) {
                setError(problem);
                e.target.value = "";
                onChange(null);
                return;
              }
            }
            setError(undefined);
            onChange(selected);
          }}
        />
      </div>
    </FormControl>
  );
};

export default AvatarPicker;
