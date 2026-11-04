import { FC, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Button, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { usePurchase } from "../../hooks/usePurchase";
import { MESSAGES } from "../../utils/validation";
import { decodeEscaped, formatPrice } from "../../utils/format";
import type { Product } from "../../types/product";

type Props = {
  product: Product;
};

export const PurchaseForm: FC<Props> = ({ product }) => {
  const navigate = useNavigate();
  const { shippingAddress, setShippingAddress, isSubmitting, errorMessage, submitPurchase, resetPurchaseState } =
    usePurchase();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (await submitPurchase(product.id)) {
      resetPurchaseState();
      navigate("/mypage");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Stack gap={1.5}>
        <Text weight="bold">{decodeEscaped(product.title)}</Text>
        <Text size="L" weight="bold">
          {formatPrice(product.price)}
        </Text>
        <Text size="S" color="TEXT_GREY">
          このアプリでは決済は行いません。購入を確定すると出品者に通知されます。
        </Text>
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {errorMessage}
          </ResponseMessage>
        )}
        <FormControl label="配送先住所（必須）" helpMessage={MESSAGES.address}>
          <Input
            name="shippingAddress"
            width="100%"
            value={shippingAddress}
            maxLength={50}
            autoComplete="street-address"
            onChange={(e) => setShippingAddress(e.target.value)}
          />
        </FormControl>
        <Button type="submit" variant="primary" wide loading={isSubmitting}>
          購入を確定する
        </Button>
      </Stack>
    </form>
  );
};

export default PurchaseForm;
