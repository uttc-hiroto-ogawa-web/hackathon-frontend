import { FC, useCallback, useEffect, useState } from "react";
import { useSetAtom } from "jotai";
import { Button, Stack, Text } from "smarthr-ui";
import { apiClient } from "../../api/client";
import { serviceUnavailableAtom } from "../../store/systemAtoms";

const RETRY_INTERVAL_MS = 20000;

/**
 * サイト全体が混み合っている・一時的に利用できないときの、サイト独自の案内画面(503)。
 * 一定間隔で自動的にサーバーの状態を確認し、復旧したら元の画面に戻る。
 * (商品情報の取得失敗など、機能ごとの503ではこの画面は出ない)
 */
export const ServiceUnavailable: FC = () => {
  const setUnavailable = useSetAtom(serviceUnavailableAtom);
  const [isChecking, setIsChecking] = useState(false);

  const check = useCallback(async () => {
    setIsChecking(true);
    try {
      await apiClient.get("/health", { timeout: 8000 });
      setUnavailable(false); // 復旧した
    } catch {
      // まだ復旧していない(この画面のまま)
    } finally {
      setIsChecking(false);
    }
  }, [setUnavailable]);

  useEffect(() => {
    const timer = window.setInterval(() => void check(), RETRY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [check]);

  return (
    <div className="service-unavailable" role="alert">
      <Stack gap={1.5} align="center">
        <h1 className="service-unavailable__code">503</h1>
        <Text size="L" weight="bold">
          ただいまアクセスが集中しています
        </Text>
        <Text>
          サイトが混み合っているため、一時的にご利用いただけません。
          <br />
          しばらく待ってから、もう一度お試しください。(自動で状態を確認しています)
        </Text>
        <Button variant="primary" loading={isChecking} onClick={() => void check()}>
          もう一度試す
        </Button>
      </Stack>
    </div>
  );
};

export default ServiceUnavailable;
