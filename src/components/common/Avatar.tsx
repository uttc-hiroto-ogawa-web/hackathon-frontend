import { FC } from "react";
import { resolveImageUrl } from "../../api/client";
import { decodeEscaped } from "../../utils/format";
import { t } from "../../i18n/t";

type Props = {
  url?: string | null;
  name: string;
  size?: number;
};

/** プロフィール画像。未設定のときは、ユーザー名の頭文字を丸いアイコンで表示する */
export const Avatar: FC<Props> = ({ url, name, size = 64 }) => {
  const label = decodeEscaped(name);
  const style = { width: size, height: size, fontSize: size / 2 };
  if (url) {
    return (
      <img
        className="avatar"
        style={style}
        src={resolveImageUrl(url)}
        alt={t("{p0}のプロフィール画像", label)}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span className="avatar avatar--empty" style={style} aria-hidden="true">
      {Array.from(label)[0] ?? "?"}
    </span>
  );
};

export default Avatar;
