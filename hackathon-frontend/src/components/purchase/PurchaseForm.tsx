import { FC, FormEvent, useState } from 'react';
import {
  Base,
  Button,
  FieldSet,
  FormControl,
  Input,
  Notification,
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
          <Notification type="error" title="入力エラー" message={errorMessage} />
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
        <FieldSet title="配送先情報" innerMargin={1}>
          <FormControl
            title="配送先住所"
            htmlFor="shipping-address"
            required
          >
            <Input
              id="shipping-address"
              width="100%"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              required
            />
          </FormControl>
        </FieldSet>
        <Button type="submit" variant="primary" wide disabled={isSubmitting}>
          {isSubmitting ? '購入処理中...' : '購入を確定する'}
        </Button>
      </Stack>
    </form>
  );
};

export default PurchaseForm;
