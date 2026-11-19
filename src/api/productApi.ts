import { apiClient } from "./client";
import type { ProductFilter } from "../store/productAtoms";
import { toQueryParams } from "../utils/search";
import type { ListQuery } from "../types/search";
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
      ...toQueryParams(filter.search),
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
export const fetchMyProducts = async (query: ListQuery = { limit: 50 }): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>("/api/me/products", {
    params: query,
  });
  return data;
};

/** 出品者が現在出品している(販売中の)商品。誰でも見られる。検索条件はトップと同じ */
export const fetchSellerProducts = async (
  sellerId: number,
  query: ListQuery,
): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>(
    `/api/profiles/${sellerId}/products`,
    { params: query },
  );
  return data;
};

/** 自分がいいねした商品 */
export const fetchMyLikedProducts = async (query: ListQuery = { limit: 50 }): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>(
    "/api/me/liked-products",
    { params: query },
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
  // AIで短縮した動画の下書きID(動画そのものは送らない。サーバーに保管済みの短縮動画が商品に紐づく)
  if (payload.videoDraftId) {
    formData.append("video_draft_id", payload.videoDraftId);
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
