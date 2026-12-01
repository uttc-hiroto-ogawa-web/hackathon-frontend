import { FC } from "react";
import { Text } from "smarthr-ui";
import { t } from "../../i18n/t";

export const Footer: FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <Text size="S" color="TEXT_GREY">{t("© {p0} 次世代フリマアプリ Hackathon Team. All rights reserved.", year)}</Text>
    </footer>
  );
};

export default Footer;
