type LoadingProps = {
  /** 画面全体を覆うオーバーレイ表示にするか */
  fullScreen?: boolean;
  /** スピナーの下に表示するメッセージ */
  message?: string;
  /** スピナーのサイズ */
  size?: "small" | "medium" | "large";
};

const Loading = ({
  fullScreen = false,
  message,
  size = "medium",
}: LoadingProps) => {
  const content = (
    <div className={`loading loading-${size}`}>
      <div
        className="loading-spinner"
        role="status"
        aria-live="polite"
        aria-label="読み込み中"
      />
      {message && <p className="loading-message">{message}</p>}
    </div>
  );

  if (fullScreen) {
    return <div className="loading-overlay">{content}</div>;
  }

  return content;
};

export default Loading;
