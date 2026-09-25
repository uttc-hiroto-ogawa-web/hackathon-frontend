import { ChangeEvent, FC, SubmitEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Cluster,
  Fieldset,
  FormControl,
  Input,
  ResponseMessage,
  RequiredLabel,
  Select,
  Stack,
  Textarea,
} from 'smarthr-ui';
import type { ProductCategory, ProductCondition } from '../../types/product';
import { useProductForm } from '../../hooks/useProducts';
import { DescriptionGenerator } from '../ai/DescriptionGenerator';

const CATEGORY_OPTIONS: { value: ProductCategory; label: string }[] = [
  { value: 'FASHION', label: 'ファッション' },
  { value: 'ELECTRONICS', label: '家電・スマホ' },
  { value: 'BOOK', label: '本・雑誌' },
  { value: 'HOBBY', label: 'ホビー・グッズ' },
  { value: 'OTHER', label: 'その他' },
];

const CONDITION_OPTIONS: { value: ProductCondition; label: string }[] = [
  { value: 'NEW', label: '新品・未使用' },
  { value: 'LIKE_NEW', label: '未使用に近い' },
  { value: 'GOOD', label: '目立った傷や汚れなし' },
  { value: 'FAIR', label: 'やや傷や汚れあり' },
  { value: 'POOR', label: '状態が悪い' },
];

export const ProductForm: FC = () => {
  const navigate = useNavigate();
  const {
    form,
    updateForm,
    setImage,
    submitProductForm,
    isSubmitting,
    formError,
    createdProduct,
    resetForm,
  } = useProductForm();

  // 出品成功(createdProductAtomの更新)を検知して詳細ページへ遷移する
  useEffect(() => {
    if (createdProduct) {
      navigate(`/products/${createdProduct.id}`);
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createdProduct]);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    setImage(event.target.files?.[0] ?? null);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitProductForm();
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {formError && (
          <ResponseMessage status="error">入力エラー</ResponseMessage>
        )}
        <Fieldset legend="商品情報" innerMargin={1}>
          <FormControl label="商品画像" id="product-image">
            <Cluster gap={1} align="center">
              <Input
                id="product-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {form.imagePreview && (
                <img
                  src={form.imagePreview}
                  alt="プレビュー"
                  className="product-form__preview"
                />
              )}
            </Cluster>
          </FormControl>
          <FormControl label="商品名" id="product-title" statusLabels={<RequiredLabel/>}>
            <Input
              id="product-title"
              width="100%"
              value={form.title}
              onChange={(e) => updateForm({ title: e.target.value })}
              required
            />
          </FormControl>
          <FormControl label="価格（円）" id="product-price" statusLabels={<RequiredLabel/>}>
            <Input
              id="product-price"
              type="number"
              min={1}
              width="100%"
              value={form.price}
              onChange={(e) => updateForm({ price: e.target.value })}
              required
            />
          </FormControl>
          <Cluster gap={1.5}>
            <FormControl label="カテゴリ" id="product-category">
              <Select
                id="product-category"
                value={form.category}
                onChange={(e) =>
                  updateForm({ category: e.target.value as ProductCategory })
                }
                options={CATEGORY_OPTIONS}
              />
            </FormControl>
            <FormControl label="商品の状態" id="product-condition">
              <Select
                id="product-condition"
                value={form.condition}
                onChange={(e) =>
                  updateForm({ condition: e.target.value as ProductCondition })
                }
                options={CONDITION_OPTIONS}
              />
            </FormControl>
          </Cluster>
          <FormControl
            label="商品説明"
            id="product-description"
            statusLabels={<RequiredLabel/>}
            supplementaryMessage="AIによる自動生成文を編集して利用できます"
          >
            <Textarea
              id="product-description"
              value={form.description}
              onChange={(e) => updateForm({ description: e.target.value })}
              rows={6}
              width="100%"
              required
            />
          </FormControl>
          <DescriptionGenerator />
        </Fieldset>
        <Button type="submit" variant="primary" wide disabled={isSubmitting}>
          {isSubmitting ? '出品中...' : 'この内容で出品する'}
        </Button>
      </Stack>
    </form>
  );
};

export default ProductForm;
