import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { fetchPublicMaintenance } from "../api/adminApi";
import { setMaintenanceHandler } from "../api/client";
import { maintenanceAtom } from "../store/systemAtoms";

const POLL_MS = 30 * 1000;

/**
 * メンテナンスモードの状態を同期する。App で1回だけ呼ぶ。
 * 起動時と30秒ごとに確認し、APIが「メンテナンス中」と返したときにもすぐ反映する。
 * 確認に失敗したとき(ネットワークなど)は、状態を変えない。
 */
export const useMaintenanceSync = () => {
  const setMaintenance = useSetAtom(maintenanceAtom);

  useEffect(() => {
    let mounted = true;
    const load = () =>
      fetchPublicMaintenance()
        .then((s) => {
          if (mounted) setMaintenance(s.enabled ? { message: s.message } : null);
        })
        .catch(() => undefined);
    void load();
    setMaintenanceHandler(() => void load());
    const id = window.setInterval(() => void load(), POLL_MS);
    return () => {
      mounted = false;
      window.clearInterval(id);
      setMaintenanceHandler(null);
    };
  }, [setMaintenance]);
};
