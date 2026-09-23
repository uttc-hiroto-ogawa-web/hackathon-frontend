import {
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Link, type LinkProps } from "react-router-dom";

/**
 * 画面左下にホバー中のURLを表示するステータスバー。
 * ブラウザネイティブのステータスバー表示を再現するために使用する。
 */
const HoverUrlStatusBar = ({ url }: { url: string | null }) => {
  if (!url) return null;

  return <div className="hover-url-status-bar">{url}</div>;
};

type CommonProps = {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
};

/**
 * 通常のボタンとして使う場合のprops。
 * フォーム内での意図しない送信を防ぐため、typeはデフォルトで "button" とする。
 */
type AsButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
    href?: undefined;
    type?: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  };

/**
 * リンクとして使う場合のprops。
 * hrefが指定されると自動的にリンク表示になり、ホバー時にURLをステータスバーに表示する。
 */
type AsLinkProps = CommonProps &
  Omit<LinkProps, "to" | "className"> & {
    href: string;
  };

type ButtonProps = AsButtonProps | AsLinkProps;

const isLinkProps = (props: ButtonProps): props is AsLinkProps => {
  return typeof (props as AsLinkProps).href === "string";
};

const Button = (props: ButtonProps) => {
  const [hoveredUrl, setHoveredUrl] = useState<string | null>(null);
  const { children, variant = "primary", className = "" } = props;
  const buttonClassName = `btn btn-${variant} ${className}`.trim();

  if (isLinkProps(props)) {
    const { href, onMouseEnter, onMouseLeave, ...rest } = props;

    const handleMouseEnter = (e: MouseEvent<HTMLAnchorElement>) => {
      setHoveredUrl(href);
      onMouseEnter?.(e);
    };

    const handleMouseLeave = (e: MouseEvent<HTMLAnchorElement>) => {
      setHoveredUrl(null);
      onMouseLeave?.(e);
    };

    // 外部URL（http/httpsで始まる）はaタグ、内部パスはrouterのLinkを使う
    const isExternal = /^https?:\/\//.test(href);

    if (isExternal) {
      return (
        <>
          <a
            {...(rest as Omit<
              React.AnchorHTMLAttributes<HTMLAnchorElement>,
              "href" | "className"
            >)}
            href={href}
            className={buttonClassName}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            {children}
          </a>
          <HoverUrlStatusBar url={hoveredUrl} />
        </>
      );
    }

    return (
      <>
        <Link
          {...rest}
          to={href}
          className={buttonClassName}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {children}
        </Link>
        <HoverUrlStatusBar url={hoveredUrl} />
      </>
    );
  }

  const { type = "button", ...rest } = props as AsButtonProps;

  return (
    <button {...rest} type={type} className={buttonClassName}>
      {children}
    </button>
  );
};

export default Button;
