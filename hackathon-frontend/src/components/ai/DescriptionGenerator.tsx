import { FC, useState } from "react";
import { Button, Cluster, ResponseMessage, Text } from "smarthr-ui";
import type { ProductCategory } from "../../types/product";
import { useAI } from "../../hooks/useAI";

type DescriptionGeneratorProps = {
  title: string;
  category: ProductCategory;
  image: File | null;
  onGenerated: (description: string) => void;
};

export const DescriptionGenerator: FC<DescriptionGeneratorProps> = ({
  title,
  category,
  image,
  onGenerated,
}) => {
  const { generateDescription } = useAI();
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGenerate = async () => {
    setErrorMessage(null);

    if (title.trim().length === 0) {
      setErrorMessage("商品名を入力してからAI生成を実行してください。");
      return;
    }

    setIsGenerating(true);
    try {
      const description = await generateDescription({ title, category, image });
      onGenerated(description);
    } catch (error) {
      console.error(error);
      setErrorMessage(
        "説明文の自動生成に失敗しました。しばらくしてから再度お試しください。",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="description-generator">
      {errorMessage && (
        <ResponseMessage status="error">生成エラー</ResponseMessage>
      )}
      <Cluster gap={1} align="center">
        <Button
          type="button"
          variant="secondary"
          onClick={handleGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? "Geminiが生成中..." : "AIで商品説明を自動生成"}
        </Button>
        <Text size="S" color="TEXT_GREY">
          商品名・カテゴリ・画像をもとにGemini APIが説明文を提案します
        </Text>
      </Cluster>
    </div>
  );
};

export default DescriptionGenerator;
