import { FC, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Heading, Notification, Stack, Text } from 'smarthr-ui';
import { PurchaseForm } from '../components/purchase/PurchaseForm';
import { Loading } from '../components/common/Loading';
import { useProducts } from '../hooks/useProducts';
import { createPurchase } from '../api/purchaseApi';

export const PurchasePage: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { getProductById, isLoading } = useProducts({ pageSize: 1 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (isLoading) {
    return <Loading text="商品情報を読み込んでいます..." />;
  }

  const product = productId ? getProductById(productId) : undefined;

  if (!product) {
    return <Text color="TEXT_ERROR">商品が見つかりませんでした。</Text>;
  }

  const handleSubmit = async (shippingAddress: string) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await createPurchase({ productId: product.id, shippingAddress });
      navigate('/mypage');
    } catch (error) {
      console.error(error);
      setErrorMessage('購入処理に失敗しました。時間をおいて再度お試しください。');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Stack gap={1.5} className="purchase-page">
      <Heading type="screenTitle">購入手続き</Heading>
      {errorMessage && (
        <Notification type="error" title="購入エラー" message={errorMessage} />
      )}
      <PurchaseForm
        product={product}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </Stack>
  );
};

export default PurchasePage;
