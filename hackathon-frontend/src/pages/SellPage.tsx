import { FC, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heading, Notification, Stack } from 'smarthr-ui';
import { ProductForm, ProductFormValues } from '../components/product/ProductForm';
import { createProduct } from '../api/productApi';

export const SellPage: FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (values: ProductFormValues) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const created = await createProduct(values);
      navigate(`/products/${created.id}`);
    } catch (error) {
      console.error(error);
      setErrorMessage('商品の出品に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={1.5} className="sell-page">
      <Heading type="screenTitle">商品を出品する</Heading>
      {errorMessage && (
        <Notification type="error" title="出品エラー" message={errorMessage} />
      )}
      <ProductForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </Stack>
  );
};

export default SellPage;
