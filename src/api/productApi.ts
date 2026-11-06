import { apiClient } from "./client";
import type { ProductFilter } from "../store/productAtoms";
import type {
  CreateProductPayload,
  Product,
  ProductListResponse,
} from "../types/product";

export const fetchProducts = async (
  filter: ProductFilter,
): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>("/api/products", {
    params: {
      keyword: filter.keyword || undefined,
      category: filter.category,
      page: filter.page,
      limit: filter.pageSize,
    },
  });
  return data;
};

export const fetchProductById = async (productId: number): Promise<Product> => {
  const { data } = await apiClient.get<Product>(`/api/products/${productId}`);
  return data;
};

/** 自分が出品した商品(売却済み・要確認を含む) */
export const fetchMyProducts = async (): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>("/api/me/products", {
    params: { limit: 50 },
  });
  return data;
};

/** 自分がいいねした商品 */
export const fetchMyLikedProducts = async (): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>(
    "/api/me/liked-products",
    { params: { limit: 50 } },
  );
  return data;
};

/** いいね済みの商品ID一覧(ハート表示用) */
export const fetchLikedProductIds = async (): Promise<number[]> => {
  const { data } = await apiClient.get<{ product_ids: number[] }>("/api/likes/me");
  return data.product_ids;
};

/** 出品。バックエンドは multipart/form-data を受け取る(画像は任意) */
export const createProduct = async (
  payload: CreateProductPayload,
): Promise<Product> => {
  const formData = new FormData();
  formData.append("title", payload.title);
  formData.append("price", String(payload.price));
  formData.append("category", payload.category);
  formData.append("condition", payload.condition);
  formData.append("description", payload.description);
  if (payload.image) {
    formData.append("image", payload.image);
  }

  // Content-Type は指定しない(axiosがboundary付きで自動設定する。手書きするとboundaryが欠けて失敗する)
  const { data } = await apiClient.post<Product>("/api/products", formData);
  return data;
};

export const setProductLike = async (
  productId: number,
  liked: boolean,
): Promise<void> => {
  if (liked) {
    await apiClient.post(`/api/products/${productId}/like`);
  } else {
    await apiClient.delete(`/api/products/${productId}/like`);
  }
};

/** 出品の取り消し(未売却の商品のみ。売却済みはサーバーが409で拒否する) */
export const deleteProduct = async (productId: number): Promise<void> => {
  await apiClient.delete(`/api/products/${productId}`);
};
