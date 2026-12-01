import { FC, FormEvent, useState } from "react";
import { Button, FormControl, ResponseMessage, Stack, Text, Textarea } from "smarthr-ui";
import { useAI } from "../../hooks/useAI";
import { decodeEscaped } from "../../utils/format";
import { charLength } from "../../utils/validation";
import { t, tm } from "../../i18n/t";
import { UserText } from "../../i18n/react";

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
      <h3 className="section-title">{t("AIに質問する")}</h3>
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap={0.5}>
          <FormControl label={t("質問")} helpMessage={t("500文字以内")}>
            <Textarea
              name="question"
              width="100%"
              rows={3}
              maxLetters={500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
          </FormControl>
          <Button type="submit" loading={isAsking} disabled={question.trim().length === 0}>{t("質問する")}</Button>
        </Stack>
      </form>
      {askError && (
        <ResponseMessage status="error" role="alert">
          {tm(askError)}
        </ResponseMessage>
      )}
      {qaHistoryForCurrentProduct.map((entry, index) => (
        <div key={index} className="qa-entry">
          <Text weight="bold">Q. {entry.question}</Text>
          <Text>A. <UserText text={decodeEscaped(entry.answer)} /></Text>
        </div>
      ))}
    </Stack>
  );
};

export default QuestionAssistant;
