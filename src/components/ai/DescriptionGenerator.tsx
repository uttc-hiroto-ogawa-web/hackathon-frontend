import { FC } from 'react';
import { Button, Cluster, ResponseMessage, Text } from 'smarthr-ui';
import { useProductForm } from '../../hooks/useProducts';
import { useAI } from '../../hooks/useAI';

export const DescriptionGenerator: FC = () => {
  // 商品名・カテゴリ・画像はProductFormと同じグローバルstate(productFormAtom)から取得する
  const { form } = useProductForm();
  const { generateDescription, isGenerating, generationError } = useAI();

  return (
    <div className="description-generator">
      {generationError && (
        <ResponseMessage status="error">生成エラー</ResponseMessage>
      )}
      <Cluster gap={1} align="center">
        <Button
          type="button"
          variant="secondary"
          onClick={generateDescription}
          disabled={isGenerating || form.title.trim().length === 0}
        >
          {isGenerating ? 'Geminiが生成中...' : 'AIで商品説明を自動生成'}
        </Button>
        <Text size="S" color="TEXT_GREY">
          商品名・カテゴリ・画像をもとにGemini APIが説明文を提案します
        </Text>
      </Cluster>
    </div>
  );
};

export default DescriptionGenerator;
