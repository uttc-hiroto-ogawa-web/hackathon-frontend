import { ChangeEvent, FC, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  FormControl,
  Input,
  ResponseMessage,
  Select,
  Stack,
  Textarea,
} from "smarthr-ui";
import { useAI } from "../../hooks/useAI";
import { useProductForm } from "../../hooks/useProducts";
import { useTitleCheck } from "../../hooks/useTitleCheck";
import { analyzeListingPrice } from "../../api/priceApi";
import { PROHIBITED_MESSAGE } from "../../utils/prohibited";
import { PriceDistribution } from "./PriceDistribution";
import { VideoShortener } from "./VideoShortener";
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  type ProductCategory,
  type ProductCondition,
} from "../../types/product";
import { DescriptionGenerator } from "../ai/DescriptionGenerator";
import { t, tm } from "../../i18n/t";

// 選択肢の表示名は、描画のたびに、いまの表示言語にする
const categoryOptions = () => CATEGORY_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }));
const conditionOptions = () => CONDITION_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }));

export const ProductForm: FC = () => {
  const navigate = useNavigate();
  const { form, updateForm, setImage, resetForm, submitProductForm, isSubmitting, formError } =
    useProductForm();
  const { prohibited: titleProhibited } = useTitleCheck(form.title);
  const { analyzeImage, isAnalyzing, analysisResult, analysisError } = useAI();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (titleProhibited) return; // 禁止対象の商品名は送信しない(サーバーでも必ず拒否される)
    const created = await submitProductForm();
    if (created) {
      resetForm();
      navigate(`/products/${created.id}`);
    }
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImage(event.target.files?.[0] ?? null);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {formError && (
          <ResponseMessage status="error" role="alert">
            {tm(formError)}
          </ResponseMessage>
        )}
        <FormControl label={t("商品画像")} helpMessage={t("JPEG/PNG/GIF/WebP、5MBまで")}>
          <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={handleImageChange} />
        </FormControl>
        {form.imagePreview && (
          <img className="product-form__preview" src={form.imagePreview} alt={t("選択した画像のプレビュー")} />
        )}
        <FormControl label={t("商品名（必須）")} helpMessage={t("100文字以内")}>
          <Input
            name="title"
            width="100%"
            value={form.title}
            maxLength={100}
            onChange={(e) => updateForm({ title: e.target.value })}
          />
        </FormControl>
        {titleProhibited && (
          <ResponseMessage status="error" role="alert">
            {tm(PROHIBITED_MESSAGE)}
          </ResponseMessage>
        )}
        <FormControl label={t("価格（円）（必須）")} helpMessage={t("1〜10,000,000の整数")}>
          <Input
            name="price"
            inputMode="numeric"
            width="12rem"
            value={form.price}
            maxLength={8}
            onChange={(e) => updateForm({ price: e.target.value.replace(/[^0-9]/g, "") })}
          />
        </FormControl>
        <FormControl label={t("カテゴリ（必須）")}>
          <Select
            name="category"
            options={categoryOptions()}
            value={form.category}
            onChangeValue={(value) => updateForm({ category: value as ProductCategory })}
          />
        </FormControl>
        <FormControl label={t("商品の状態（必須）")}>
          <Select
            name="condition"
            options={conditionOptions()}
            value={form.condition}
            onChangeValue={(value) => updateForm({ condition: value as ProductCondition })}
          />
        </FormControl>

        <PriceDistribution
          buttonLabel={t("商品分布を確認する")}
          disabled={!form.image || form.title.trim() === "" || titleProhibited}
          disabledReason={t("商品画像と商品名を入力すると確認できます。")}
          load={() => analyzeListingPrice(form.title.trim(), form.image as File)}
        />

        <VideoShortener titleProhibited={titleProhibited} />

        <DescriptionGenerator />

        <FormControl label={t("商品説明（必須）")} helpMessage={t("2000文字以内")}>
          <Textarea
            name="description"
            width="100%"
            rows={8}
            maxLetters={2000}
            value={form.description}
            onChange={(e) => updateForm({ description: e.target.value })}
          />
        </FormControl>

        <Stack gap={0.5}>
          <Button
            type="button"
            loading={isAnalyzing}
            disabled={!form.image}
            onClick={() => void analyzeImage()}
          >{t("画像と商品情報の整合性をAIで確認")}</Button>
          {analysisError && (
            <ResponseMessage status="error" role="alert">
              {tm(analysisError)}
            </ResponseMessage>
          )}
          {analysisResult && <ResponseMessage status="info">{analysisResult}</ResponseMessage>}
        </Stack>

        <Button type="submit" variant="primary" wide loading={isSubmitting} disabled={titleProhibited}>{t("出品する")}</Button>
      </Stack>
    </form>
  );
};

export default ProductForm;
