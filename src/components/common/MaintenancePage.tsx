import { FC } from "react";
import { Link } from "react-router-dom";
import { Stack, Text } from "smarthr-ui";
import { useAtomValue } from "jotai";
import { maintenanceAtom } from "../../store/systemAtoms";
import { t } from "../../i18n/t";

/**
 * メンテナンスモード中の案内画面。一般の利用者はこの画面だけが表示される。
 * 管理画面(/admin)だけは、管理者がログインして操作できる(メンテナンスの解除もここから行う)。
 */
export const MaintenancePage: FC = () => {
  const state = useAtomValue(maintenanceAtom);
  return (
    <div className="service-unavailable" role="alert">
      <Stack gap={1.5} align="center">
        <h1 className="service-unavailable__code">🛠️</h1>
        <Text size="L" weight="bold">{t("ただいまメンテナンス中です")}</Text>
        <Text>
          {state?.message ? state.message : t("ご不便をおかけします。しばらくしてから、もう一度お試しください。")}
        </Text>
        <Link to="/admin" className="maintenance-admin-link">{t("管理者の方はこちら")}</Link>
      </Stack>
    </div>
  );
};

export default MaintenancePage;
