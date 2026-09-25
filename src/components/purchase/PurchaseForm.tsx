import { FC, SubmitEvent, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Base,
  Button,
  Fieldset,
  FormControl,
  Input,
  RequiredLabel,
  ResponseMessage,
  Stack,
  Text,
} from 'smarthr-ui';
import { useProductDetail } from '../../hooks/useProducts';
import { usePurchase } from '../../hooks/usePurchase';
import { formatPrice } from '../../utils/format';
import { Loading } from '../common/Loading';

export const PurchaseForm: FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { product, isLoading } = useProductDetail(productId);
  const {
    shippingAddress,
    setShippingAddress,
    isSubmitting,
    errorMessage,
    isCompleted,
    submitPurchase,
    resetPurchaseState,
  } = usePurchase();

  // 購入完了(purchaseCompletedAtom)を検知してマイページへ遷移する
  useEffect(() => {
    if (isCompleted) {
      resetPurchaseState();
      navigate('/mypage');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCompleted]);

  if (isLoading) {
    return <Loading text="商品情報を読み込んでいます..." />;
  }

  if (!product) {
    return <Text color="TEXT_BLACK" emphasis>商品が見つかりませんでした。</Text>;
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitPurchase(product.id);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {errorMessage && (
          <ResponseMessage status="error">入力エラー</ResponseMessage>
        )}
        <Base padding={1}>
          <Stack gap={0.5}>
            <Text weight="bold">{product.title}</Text>
            <Text size="L">{formatPrice(product.price)}</Text>
            <Text size="S" color="TEXT_GREY">
              ※本ハッカソンでは決済API連携は行わず、購入確定のみ行います。
            </Text>
          </Stack>
        </Base>
        <Fieldset legend="配送先情報" innerMargin={1}>
          <FormControl label="配送先住所" id="shipping-address" statusLabels={<RequiredLabel/>}>
            <Input
              id="shipping-address"
              width="100%"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              required
            />
          </FormControl>
        </Fieldset>
        <Button type="submit" variant="primary" wide disabled={isSubmitting}>
          {isSubmitting ? '購入処理中...' : '購入を確定する'}
        </Button>
      </Stack>
    </form>
  );
};

export default PurchaseForm;
