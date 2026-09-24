import { FC, SubmitEvent, useState } from 'react';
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
import type { Product } from '../../types/product';
import { formatPrice } from '../../utils/format';

type PurchaseFormProps = {
  product: Product;
  onSubmit: (shippingAddress: string) => Promise<void>;
  isSubmitting: boolean;
};

export const PurchaseForm: FC<PurchaseFormProps> = ({
  product,
  onSubmit,
  isSubmitting,
}) => {
  const [shippingAddress, setShippingAddress] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (shippingAddress.trim().length === 0) {
      setErrorMessage('配送先住所を入力してください。');
      return;
    }

    await onSubmit(shippingAddress);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        {errorMessage && (
          <ResponseMessage status="error" >入力エラー</ResponseMessage>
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
        <Fieldset legend="配送先情報" helpMessage="配送情報を入力してください" innerMargin={1}>
          <FormControl
            label="配送先住所"
            id="shipping-address"
            statusLabels={<RequiredLabel/>}
          >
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
