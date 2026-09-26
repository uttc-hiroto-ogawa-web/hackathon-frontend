import { apiClient, authHeader } from './client';
import type { ProductFilter } from '../store/productAtoms';
import type {
  CreateProductPayload,
  Product,
  ProductListResponse,
} from '../types/product';

export const fetchProducts = async (
  filter: ProductFilter,
  token?: string,
): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>('/api/products', {
    params: {
      keyword: filter.keyword || undefined,
      category: filter.category,
      sellerId: filter.sellerId,
      likedOnly: filter.likedOnly || undefined,
      page: filter.page,
      pageSize: filter.pageSize,
    },
    headers: authHeader(token),
  });
  return data;
};

export const fetchProductById = async (
  productId: string,
  token?: string,
): Promise<Product> => {
  const { data } = await apiClient.get<Product>(`/api/products/${productId}`, {
    headers: authHeader(token),
  });
  return data;
};

export const fetchProductLikes = async (token: string): Promise<string[]> => {
  const { data } = await apiClient.get<string[]>('/api/products/likes', {
    headers: authHeader(token),
  });
  return data;
};

export const createProduct = async (
  payload: CreateProductPayload,
  token: string,
): Promise<Product> => {
  const formData = new FormData();
  formData.append('title', payload.title);
  formData.append('price', String(payload.price));
  formData.append('category', payload.category);
  formData.append('condition', payload.condition);
  formData.append('description', payload.description);
  if (payload.image) {
    formData.append('image', payload.image);
  }

  const { data } = await apiClient.post<Product>('/api/products', formData, {
    headers: {
      ...authHeader(token),
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const toggleProductLike = async (
  productId: string,
  liked: boolean,
  token: string,
): Promise<void> => {
  if (liked) {
    await apiClient.post(`/api/products/${productId}/likes`, null, {
      headers: authHeader(token),
    });
  } else {
    await apiClient.delete(`/api/products/${productId}/likes`, {
      headers: authHeader(token),
    });
  }
};
