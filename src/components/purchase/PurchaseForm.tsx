import { FC, FormEvent, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, FormControl, Input, ResponseMessage, Stack, Text } from "smarthr-ui";
import { useAuth } from "../../hooks/useAuth";
import { usePurchase } from "../../hooks/usePurchase";
import { MESSAGES } from "../../utils/validation";
import { decodeEscaped, formatPrice } from "../../utils/format";
import type { Product } from "../../types/product";
import { t, tm } from "../../i18n/t";
import { UserText } from "../../i18n/react";

type Props = {
  product: Product;
};

export const PurchaseForm: FC<Props> = ({ product }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { shippingAddress, setShippingAddress, isSubmitting, errorMessage, submitPurchase, resetPurchaseState } =
    usePurchase();

  // プロフィールに登録した住所を配送先の初期値にする(この画面で自由に修正できる)。
  // 画面を開くたびに初期値へ戻し、別の商品の購入時に前回の入力が残らないようにする。
  const profileAddress = currentUser?.address ?? "";
  useEffect(() => {
    setShippingAddress(profileAddress);
    // 商品が変わったとき・プロフィールの住所が変わったときだけ初期化する(入力中は上書きしない)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, profileAddress]);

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
        <Text weight="bold"><UserText text={decodeEscaped(product.title)} /></Text>
        <Text size="L" weight="bold">
          {formatPrice(product.price)}
        </Text>
        <Text size="S" color="TEXT_GREY">{t("このアプリでは決済は行いません。購入を確定すると出品者に通知されます。")}</Text>
        {errorMessage && (
          <ResponseMessage status="error" role="alert">
            {tm(errorMessage)}
          </ResponseMessage>
        )}
        <FormControl
          label={t("配送先住所（必須）")}
          helpMessage={t("プロフィールの住所を入力済みです。配送先が異なる場合は修正してください。{p0}", t(MESSAGES.address))}
        >
          <Input
            name="shippingAddress"
            width="100%"
            value={shippingAddress}
            maxLength={50}
            autoComplete="street-address"
            onChange={(e) => setShippingAddress(e.target.value)}
          />
        </FormControl>
        <Button type="submit" variant="primary" wide loading={isSubmitting}>{t("購入を確定する")}</Button>
      </Stack>
    </form>
  );
};

export default PurchaseForm;
