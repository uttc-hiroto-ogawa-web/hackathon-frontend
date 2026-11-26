import { ChangeEvent, FC } from "react";
import { Button, Cluster, FormControl, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useVideoShortener } from "../../hooks/useVideoShortener";
import { CLIP_SECONDS, MAX_VIDEO_ATTEMPTS } from "../../utils/video";

type Props = {
  /** 商品名が出品禁止の内容なら、動画の短縮も呼べない */
  titleProhibited: boolean;
};

/**
 * 商品動画(任意): 30秒以内・50MB以下の動画を選び、AIに「商品の魅力が伝わる10秒」へ切り取らせる。
 * 「AIで商品説明を生成」と同じく、商品画像・商品名・動画がそろって初めて呼び出せる。
 * 気に入らなければ、追加で2回(最初の1回を含め最大3回)まで依頼し直せる。元の動画はそのまま使われる。
 */
export const VideoShortener: FC<Props> = ({ titleProhibited }) => {
  const { form, isShortening, error, selectVideo, removeVideo, shorten } = useVideoShortener();
  const attemptsLeft = form.videoAttemptsLeft;
  const noAttemptsLeft = attemptsLeft !== null && attemptsLeft <= 0;
  const ready = Boolean(form.image) && form.title.trim() !== "" && Boolean(form.video) && !titleProhibited;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    void selectVideo(event.target.files?.[0] ?? null);
    event.target.value = ""; // 同じファイルを選び直せるようにする
  };

  const buttonLabel =
    attemptsLeft === null
      ? "AIで動画を10秒に短縮"
      : noAttemptsLeft
        ? "短縮の依頼は上限に達しました"
        : `もう一度AIで短縮する(あと${attemptsLeft}回)`;

  return (
    <Stack gap={0.75}>
      <FormControl
        label="商品動画(任意)"
        helpMessage={`30秒以内・50MB以下・フルHD(1080p)以下(MP4/MOV/WebM)。AIが商品の魅力が伝わる${CLIP_SECONDS}秒を切り取ります(切り取りのみで、明るさ・形などの加工はしません)。`}
      >
        <input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={handleChange} />
      </FormControl>
      {form.video && (
        <Cluster gap={1} align="center">
          <Text size="S">
            選択中: {form.video.name}({(form.video.size / 1024 / 1024).toFixed(1)}MB)
          </Text>
          <Button type="button" size="S" variant="secondary" onClick={removeVideo}>
            動画を削除
          </Button>
        </Cluster>
      )}
      <Cluster gap={1} align="center">
        <Button
          type="button"
          loading={isShortening}
          disabled={!ready || noAttemptsLeft}
          onClick={() => void shorten()}
        >
          {buttonLabel}
        </Button>
        {!ready && !noAttemptsLeft && (
          <Text size="S" color="TEXT_GREY">
            商品画像・商品名・動画を入力すると使えます。
          </Text>
        )}
      </Cluster>
      {isShortening && (
        <Text size="S" color="TEXT_GREY">
          動画をアップロードしてAIが切り取っています。1分ほどかかることがあります…
        </Text>
      )}
      {error && (
        <ResponseMessage status="error" role="alert">
          {error}
        </ResponseMessage>
      )}
      {form.videoClipUrl && (
        <Stack gap={0.5}>
          <Text size="S" weight="bold">
            短縮した動画(出品すると、この動画が商品ページに載ります)
          </Text>
          <video className="product-form__video" src={form.videoClipUrl} controls muted playsInline />
          <Text size="S" color="TEXT_GREY">
            保存されるのはこの短縮後の動画だけで、元の動画はサーバーに保存されません。
            {attemptsLeft !== null &&
              `(AIへの依頼 ${MAX_VIDEO_ATTEMPTS - attemptsLeft}/${MAX_VIDEO_ATTEMPTS}回)`}
          </Text>
        </Stack>
      )}
    </Stack>
  );
};

export default VideoShortener;
