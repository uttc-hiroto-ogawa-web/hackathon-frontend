import { FC, ReactNode } from "react";

type ScreenTitleProps = {
  children: ReactNode;
};

/** 画面の見出し(h1)。SmartHR UIのHeadingはh1向けの種別が廃止されているため、自前のh1で表示する */
export const ScreenTitle: FC<ScreenTitleProps> = ({ children }) => (
  <h1 className="screen-title">{children}</h1>
);

export default ScreenTitle;
