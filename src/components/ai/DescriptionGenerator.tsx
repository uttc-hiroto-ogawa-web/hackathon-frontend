import { FC } from "react";
import { Button, ResponseMessage, Stack } from "smarthr-ui";
import { useAI } from "../../hooks/useAI";
import { useProductForm } from "../../hooks/useProducts";
import { t, tm } from "../../i18n/t";

/** 入力済みの商品名・カテゴリ・状態から、Geminiで商品説明を生成してフォームへ反映する */
export const DescriptionGenerator: FC = () => {
  const { generateDescription, isGenerating, generationError } = useAI();
  const { form } = useProductForm();

  return (
    <Stack gap={0.5}>
      <Button
        type="button"
        loading={isGenerating}
        disabled={form.title.trim().length === 0}
        onClick={() => void generateDescription()}
      >{t("AIで商品説明を生成")}</Button>
      {generationError && (
        <ResponseMessage status="error" role="alert">
          {tm(generationError)}
        </ResponseMessage>
      )}
    </Stack>
  );
};

export default DescriptionGenerator;
