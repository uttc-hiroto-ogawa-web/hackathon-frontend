import { FC } from 'react';
import { Heading, Stack } from 'smarthr-ui';
import { PurchaseForm } from '../components/purchase/PurchaseForm';

export const PurchasePage: FC = () => (
  <Stack gap={1.5} className="purchase-page">
    <Heading className="screenTitle">購入手続き</Heading>
    <PurchaseForm />
  </Stack>
);

export default PurchasePage;
