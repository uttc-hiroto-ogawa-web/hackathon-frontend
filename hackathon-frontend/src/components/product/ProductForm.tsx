import { ChangeEvent, FC, FormEvent, useState } from 'react';
import {
  Button,
  Cluster,
  FieldSet,
  FormControl,
  Input,
  Notification,
  Select,
  Stack,
  Textarea,
} from 'smarthr-ui';
import type { ProductCategory, ProductCondition } from '../../types/product';
import { DescriptionGenerator } from '../ai/DescriptionGenerator';

export type ProductFormValues = {
  title: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  description: string;
  image: File | null;
};

type ProductFormProps = {
  onSubmit: (values: ProductFormValues) => Promise<void>;
  isSubmitting: boolean;
};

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

export const ProductForm: FC<ProductFormProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<ProductCategory>('OTHER');
  const [condition, setCondition] = useState<ProductCondition>('GOOD');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const parsedPrice = Number(price);
    if (title.trim().length === 0) {
      setErrorMessage('商品名を入力してください。');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('価格は1円以上の数値で入力してください。');
      return;
    }
    if (description.trim().length === 0) {
      setErrorMessage('商品説明を入力してください。');
      return;
    }

    await onSubmit({
      title,
      price: parsedPrice,
      category,
      condition,
      description,
      image,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {errorMessage && (
          <Notification type="error" title="入力エラー" message={errorMessage} />
        )}
        <FieldSet title="商品情報" innerMargin={1}>
          <FormControl title="商品画像" htmlFor="product-image">
            <Cluster gap={1} align="center">
              <Input
                id="product-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="プレビュー"
                  className="product-form__preview"
                />
              )}
            </Cluster>
          </FormControl>
          <FormControl title="商品名" htmlFor="product-title" required>
            <Input
              id="product-title"
              width="100%"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </FormControl>
          <FormControl title="価格（円）" htmlFor="product-price" required>
            <Input
              id="product-price"
              type="number"
              min={1}
              width="100%"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </FormControl>
          <Cluster gap={1.5}>
            <FormControl title="カテゴリ" htmlFor="product-category">
              <Select
                id="product-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProductCategory)
                }
                options={CATEGORY_OPTIONS}
              />
            </FormControl>
            <FormControl title="商品の状態" htmlFor="product-condition">
              <Select
                id="product-condition"
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as ProductCondition)
                }
                options={CONDITION_OPTIONS}
              />
            </FormControl>
          </Cluster>
          <FormControl
            title="商品説明"
            htmlFor="product-description"
            required
            supplementaryMessage="AIによる自動生成文を編集して利用できます"
          >
            <Textarea
              id="product-description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={6}
              width="100%"
              required
            />
          </FormControl>
          <DescriptionGenerator
            title={title}
            category={category}
            image={image}
            onGenerated={(text) => setDescription(text)}
          />
        </FieldSet>
        <Button type="submit" variant="primary" wide disabled={isSubmitting}>
          {isSubmitting ? '出品中...' : 'この内容で出品する'}
        </Button>
      </Stack>
    </form>
  );
};

export default ProductForm;
