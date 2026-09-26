import { FC, SubmitEvent, useState } from 'react';
import {
  Base,
  Button,
  Cluster,
  Heading,
  ResponseMessage,
  Stack,
  Text,
  Textarea,
} from 'smarthr-ui';
import { useAI } from '../../hooks/useAI';

export const QuestionAssistant: FC = () => {
  // どの商品についての質問かはcurrentProductIdAtom(ProductDetailが更新)から取得する
  const { askQuestion, isAsking, askError, qaHistoryForCurrentProduct } = useAI();
  const [question, setQuestion] = useState('');

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length === 0) {
      return;
    }
    await askQuestion(trimmed);
    setQuestion('');
  };

  return (
    <Base padding={1} className="question-assistant">
      <Stack gap={1}>
        <Heading type="subBlockTitle">この商品についてAIに質問する</Heading>
        {askError && (
          <ResponseMessage status="error">エラー</ResponseMessage>
        )}
        {qaHistoryForCurrentProduct.length > 0 && (
          <Stack gap={0.75}>
            {qaHistoryForCurrentProduct.map((entry, index) => (
              <Stack gap={0.25} key={index}>
                <Text weight="bold">Q. {entry.question}</Text>
                <Text>A. {entry.answer}</Text>
              </Stack>
            ))}
          </Stack>
        )}
        <form onSubmit={handleSubmit}>
          <Cluster gap={1} align="flex-end">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={2}
              width="100%"
              placeholder="例: サイズ感を教えてください"
            />
            <Button type="submit" variant="secondary" disabled={isAsking}>
              {isAsking ? '確認中...' : '質問する'}
            </Button>
          </Cluster>
        </form>
      </Stack>
    </Base>
  );
};

export default QuestionAssistant;
