import { FC } from "react";
import { Text } from "smarthr-ui";
import { ActivityList } from "../../components/admin/ActivityList";

/** 全ユーザーの操作ログ(管理画面の操作を含む) */
export const AdminLogsPage: FC = () => (
  <section aria-labelledby="logs-title">
    <h2 id="logs-title" className="admin-h2">
      操作ログ
    </h2>
    <Text size="S" color="TEXT_GREY">
      全ユーザーの操作の記録です。管理画面での操作(閲覧を含む)も記録されます。
    </Text>
    <ActivityList />
  </section>
);

export default AdminLogsPage;
