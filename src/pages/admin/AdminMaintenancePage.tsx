import { FC, useEffect, useState } from "react";
import { Button, Cluster, FormControl, ResponseMessage, Stack, Text, Textarea } from "smarthr-ui";
import { useSetAtom } from "jotai";
import { fetchAdminMaintenance, saveMaintenance } from "../../api/adminApi";
import { getApiErrorMessage } from "../../api/client";
import { useAdmin } from "../../components/admin/AdminLayout";
import { Loading } from "../../components/common/Loading";
import { useUnsavedGuard } from "../../hooks/useUnsavedGuard";
import { maintenanceAtom } from "../../store/systemAtoms";
import type { MaintenanceState } from "../../types/admin";

/** メンテナンスモードの強制切り替え(管理運用者のみ)。「保存」を押すまで反映されない */
export const AdminMaintenancePage: FC = () => {
  const { canEdit, runSensitive } = useAdmin();
  const setMaintenance = useSetAtom(maintenanceAtom);
  const [saved, setSaved] = useState<MaintenanceState | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAdminMaintenance()
      .then((s) => {
        setSaved(s);
        setEnabled(s.enabled);
        setMessage(s.message);
      })
      .catch((e) => setError(getApiErrorMessage(e, "状態を取得できませんでした。")));
  }, []);

  const isDirty = saved !== null && (enabled !== saved.enabled || message !== saved.message);
  useUnsavedGuard(isDirty);

  const save = async () => {
    const q = enabled
      ? "メンテナンスモードをONにします。一般の利用者は、すぐにサイトを使えなくなります。よろしいですか?"
      : "メンテナンスモードをOFFにします。一般の利用者が、サイトを使えるようになります。よろしいですか?";
    if (!window.confirm(q)) return;
    setSaving(true);
    setError(null);
    try {
      const s = await runSensitive(() => saveMaintenance({ enabled, message }));
      setSaved(s);
      setMaintenance(s.enabled ? { message: s.message } : null);
      setNotice("保存しました。");
    } catch (e) {
      setError(getApiErrorMessage(e, "保存できませんでした。"));
    } finally {
      setSaving(false);
    }
  };

  if (!saved && !error) return <Loading />;

  return (
    <section aria-labelledby="mt-title">
      <Stack gap={1.5}>
        <h2 id="mt-title" className="admin-h2">
          メンテナンスモード
        </h2>
        <Text size="S" color="TEXT_GREY">
          ONの間、一般の利用者はメンテナンスの案内画面だけが表示されます。管理画面だけは、ログインして使えます。初期状態はONです。
        </Text>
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
        {saved && (
          <Stack gap={1}>
            <Text>
              現在の状態: <strong>{saved.enabled ? "メンテナンス中(ON)" : "通常運用(OFF)"}</strong>
            </Text>
            {canEdit ? (
              <>
                <label className="admin-check">
                  <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />{" "}
                  メンテナンスモードにする
                </label>
                <FormControl label="利用者に表示するメッセージ(200文字まで)">
                  <Textarea name="message" value={message} maxLength={200} rows={3} onChange={(e) => setMessage(e.target.value)} />
                </FormControl>
                <Cluster gap={1}>
                  <Button variant="primary" size="S" disabled={!isDirty} loading={saving} onClick={() => void save()}>
                    保存
                  </Button>
                  {isDirty && <Text size="S">未保存の変更があります。</Text>}
                </Cluster>
              </>
            ) : (
              <Text size="S" color="TEXT_GREY">
                切り替えができるのは管理運用者だけです。
              </Text>
            )}
          </Stack>
        )}
      </Stack>
    </section>
  );
};

export default AdminMaintenancePage;
