import { FC } from 'react';
import { Heading, Stack } from 'smarthr-ui';
import { ProductForm } from '../components/product/ProductForm';

export const SellPage: FC = () => (
  <Stack gap={1.5} className="sell-page">
    <Heading className="screenTitle">商品を出品する</Heading>
    <ProductForm />
  </Stack>
);

export default SellPage;
