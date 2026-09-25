export type ProductCategory =
  | 'FASHION'
  | 'ELECTRONICS'
  | 'BOOK'
  | 'HOBBY'
  | 'OTHER';

export type ProductCondition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'POOR';

export type ProductStatus = 'ON_SALE' | 'SOLD_OUT';

export type Product = {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  status: ProductStatus;
  imageUrl: string;
  likeCount: number;
  createdAt: string;
};

export type CreateProductPayload = {
  title: string;
  price: number;
  category: ProductCategory;
  condition: ProductCondition;
  description: string;
  image: File | null;
};

export type ProductListResponse = {
  items: Product[];
  totalPages: number;
  totalCount: number;
};
