import api from "../lib/api";
import type { CategoriesResponse, CategoryItem } from "../types/category";

export interface CreateCategoryInput {
  name: string;
  description: string;
  imageUrl?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
}

interface CategoryResponse {
  success: boolean;
  message: string;
  data: { category: CategoryItem };
}

interface DeleteCategoryResponse {
  success: boolean;
  message: string;
}

export const getActiveCategories = async (): Promise<CategoriesResponse> => {
  const response = await api.get<CategoriesResponse>("/categories");
  return response.data;
};

export const getManagedCategories = async (): Promise<CategoriesResponse> => {
  const response = await api.get<CategoriesResponse>("/categories/manage");
  return response.data;
};

export const createCategory = async (
  data: CreateCategoryInput,
): Promise<CategoryResponse> => {
  const response = await api.post<CategoryResponse>("/categories", data);
  return response.data;
};

export const updateCategory = async (
  categoryId: string,
  data: UpdateCategoryInput,
): Promise<CategoryResponse> => {
  const response = await api.patch<CategoryResponse>(
    `/categories/${categoryId}`,
    data,
  );
  return response.data;
};

export const deleteCategory = async (
  categoryId: string,
): Promise<DeleteCategoryResponse> => {
  const response = await api.delete<DeleteCategoryResponse>(
    `/categories/${categoryId}`,
  );
  return response.data;
};
