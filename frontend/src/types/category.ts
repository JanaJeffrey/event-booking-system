export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl?: string;
  isActive: boolean;
  eventCount: number;
}

export interface CategoriesResponse {
  success: boolean;
  message: string;
  data: {
    categories: CategoryItem[];
  };
}