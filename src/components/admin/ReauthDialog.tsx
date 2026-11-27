import { FC, FormEvent, useEffect, useRef, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";

type Props = {
  /** パスワードを確かめて、再ログインする。失敗したら例外を投げる */
  onSubmit: (password: string) => Promise<void>;
  onCancel: () => void;
  validMinutes: number;
};

/**
 * 重要な操作の直前の、パスワードの再入力(再ログイン)。
 * パスワードはこの画面の中だけで使い、送信後はすぐ消す。
 */
export const ReauthDialog: FC<Props> = ({ onSubmit, onCancel, validMinutes }) => {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password === "") {
      setError("パスワードを入力してください。");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(password);
      setPassword("");
    } catch {
      // Firebaseのエラーの詳細は、パスワードの当て推量の手がかりになるため出さない
      setPassword("");
      setError("パスワードが正しくないか、確認できませんでした。もう一度入力してください。");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="reauth-title">
        <form onSubmit={(e) => void submit(e)}>
          <Stack gap={1}>
            <h2 id="reauth-title" className="admin-h2">
              パスワードの再入力
            </h2>
            <Text size="S">
              重要な操作です。本人確認のため、ログイン中のアカウントのパスワードをもう一度入力してください。
              確認後の{validMinutes}分間は、再入力なしで続けて操作できます。
            </Text>
            <FormControl label="パスワード">
              <Input
                ref={inputRef}
                type="password"
                name="reauth-password"
                autoComplete="current-password"
                value={password}
                maxLength={128}
                onChange={(e) => setPassword(e.target.value)}
              />
            </FormControl>
            {error && (
              <ResponseMessage status="error" role="alert">
                {error}
              </ResponseMessage>
            )}
            <Cluster gap={1}>
              <Button type="submit" variant="primary" size="S" loading={busy}>
                確認して続ける
              </Button>
              <Button type="button" size="S" disabled={busy} onClick={onCancel}>
                キャンセル
              </Button>
            </Cluster>
          </Stack>
        </form>
      </div>
    </div>
  );
};

export default ReauthDialog;
