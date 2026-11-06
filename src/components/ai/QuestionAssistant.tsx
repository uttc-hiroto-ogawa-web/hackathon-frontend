import { FC, FormEvent, useState } from "react";
import { Button, FormControl, ResponseMessage, Stack, Text, Textarea } from "smarthr-ui";
import { useAI } from "../../hooks/useAI";
import { decodeEscaped } from "../../utils/format";
import { charLength } from "../../utils/validation";

/** 商品についてAIに質問する(currentProductIdAtom は商品詳細ページが設定する) */
export const QuestionAssistant: FC = () => {
  const { askQuestion, isAsking, askError, qaHistoryForCurrentProduct } = useAI();
  const [question, setQuestion] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = question.trim();
    if (q.length === 0 || charLength(q) > 500) return;
    await askQuestion(q);
    setQuestion("");
  };

  return (
    <Stack gap={1}>
      <h3 className="section-title">AIに質問する</h3>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={0.5}>
          <FormControl label="質問" helpMessage="500文字以内">
            <Textarea
              name="question"
              width="100%"
              rows={3}
              maxLetters={500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </FormControl>
          <Button type="submit" loading={isAsking} disabled={question.trim().length === 0}>
            質問する
          </Button>
        </Stack>
      </form>
      {askError && (
        <ResponseMessage status="error" role="alert">
          {askError}
        </ResponseMessage>
      )}
      {qaHistoryForCurrentProduct.map((entry, index) => (
        <div key={index} className="qa-entry">
          <Text weight="bold">Q. {entry.question}</Text>
          <Text>A. {decodeEscaped(entry.answer)}</Text>
        </div>
      ))}
    </Stack>
  );
};

export default QuestionAssistant;
