import { FC, FormEvent, useEffect, useState } from "react";
import { Button, Cluster, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { sendAdminCode, verifyAdminCode } from "../../api/adminApi";
import { getApiErrorCode, getApiErrorMessage } from "../../api/client";

type Props = {
  maskedEmail: string;
  /** コードの確認に成功した */
  onVerified: () => void;
};

const ERROR_BY_CODE: Record<string, string> = {
  ADMIN_PASSWORD_REQUIRED:
    "管理画面を使うには、メールアドレスとパスワードでログインできるアカウントが必要です。マイページでパスワードを設定してください。",
  MAIL_NOT_CONFIGURED: "メールの送信設定がされていないため、認証コードを送れません。サーバーの設定(SMTP)を確認してください。",
};

/** 管理画面のメール認証(2要素目)。登録のメールアドレスに届く6桁のコードを入力する */
export const MfaForm: FC<Props> = ({ maskedEmail, onVerified }) => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await sendAdminCode();
      setSentTo(r.masked_email);
      setCooldown(r.cooldown_in_sec);
      setCode("");
    } catch (e) {
      const c = getApiErrorCode(e);
      setError((c && ERROR_BY_CODE[c]) || getApiErrorMessage(e, "認証コードを送れませんでした。"));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await verifyAdminCode(code);
      setCode("");
      onVerified();
    } catch (err) {
      setError(getApiErrorMessage(err, "認証コードを確認できませんでした。"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap={1.5} className="narrow-page">
      <h2 className="admin-h2">メール認証</h2>
      <Text>
        管理画面では、パスワードに加えて、登録のメールアドレス({maskedEmail})に届く認証コードの入力が必要です。
      </Text>
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {sentTo === null ? (
        <div>
          <Button variant="primary" size="S" loading={busy} onClick={() => void send()}>
            認証コードをメールで送る
          </Button>
        </div>
      ) : (
        <form onSubmit={(e) => void verify(e)} aria-label="認証コードの入力">
          <Stack gap={1}>
            <ResponseMessage status="info" role="status">
              {sentTo} に認証コードを送りました。届くまで数十秒かかることがあります。
            </ResponseMessage>
            <FormControl label="認証コード(6桁の数字)">
              <Input
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={8}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </FormControl>
            <Cluster gap={1}>
              <Button type="submit" variant="primary" size="S" loading={busy} disabled={code.trim() === ""}>
                確認する
              </Button>
              <Button type="button" size="S" disabled={busy || cooldown > 0} onClick={() => void send()}>
                {cooldown > 0 ? `コードを再送する(${cooldown}秒後)` : "コードを再送する"}
              </Button>
            </Cluster>
          </Stack>
        </form>
      )}
    </Stack>
  );
};

export default MfaForm;
