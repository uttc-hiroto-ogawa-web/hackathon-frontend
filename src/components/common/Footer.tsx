import { FC } from "react";
import { Text } from "smarthr-ui";

export const Footer: FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <Text size="S" color="TEXT_GREY">
        © {year} 次世代フリマアプリ Hackathon Team. All rights reserved.
      </Text>
    </footer>
  );
};

export default Footer;
