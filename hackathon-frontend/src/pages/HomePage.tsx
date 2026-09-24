import { FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Heading, Stack, Text } from 'smarthr-ui';
import { ProductList } from '../components/product/ProductList';
import { useProducts } from '../hooks/useProducts';
import { useAuth } from '../hooks/useAuth';

export const HomePage: FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    products,
    isLoading,
    likedProductIds,
    toggleLike,
    currentPage,
    totalPages,
    setPage,
  } = useProducts({ pageSize: 8 });

  return (
    <Stack gap={2} className="home-page">
      <Stack gap={0.5} className="home-page__hero">
        <Heading className="screenTitle">次世代フリマアプリへようこそ</Heading>
        <Text>AIがあなたの出品と買い物をサポートします。</Text>
        {!currentUser && (
          <Button variant="primary" onClick={() => navigate('/signup')}>
            今すぐはじめる
          </Button>
        )}
      </Stack>
      <Heading type="blockTitle">新着商品</Heading>
      <ProductList
        products={products}
        isLoading={isLoading}
        likedProductIds={likedProductIds}
        onToggleLike={toggleLike}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </Stack>
  );
};

export default HomePage;
