import { FC, FormEvent, useState } from 'react';
import {
  Base,
  Button,
  Cluster,
  Heading,
  Notification,
  Stack,
  Text,
  Textarea,
} from 'smarthr-ui';
import type { Product } from '../../types/product';
import { useAI } from '../../hooks/useAI';

type QuestionAssistantProps = {
  product: Product;
};

type QAEntry = {
  question: string;
  answer: string;
};

export const QuestionAssistant: FC<QuestionAssistantProps> = ({ product }) => {
  const { askQuestion } = useAI();
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<QAEntry[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmed = question.trim();
    if (trimmed.length === 0) {
      return;
    }

    setIsAsking(true);
    try {
      const answer = await askQuestion({ productId: product.id, question: trimmed });
      setHistory((prev) => [...prev, { question: trimmed, answer }]);
      setQuestion('');
    } catch (error) {
      console.error(error);
      setErrorMessage('質問応答の取得に失敗しました。しばらくしてから再度お試しください。');
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <Base padding={1} className="question-assistant">
      <Stack gap={1}>
        <Heading type="subBlockTitle">この商品についてAIに質問する</Heading>
        {errorMessage && (
          <Notification type="error" title="エラー" message={errorMessage} />
        )}
        {history.length > 0 && (
          <Stack gap={0.75}>
            {history.map((entry, index) => (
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
              name="question"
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
