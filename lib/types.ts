export interface Product {
  id: string;
  code: string;
  name: string;
  image_url: string;
  categories: string[];
  ingredients_text: string;
  nutrition_grades: string;
  nutriments: {
    energy_100g?: number;
    fat_100g?: number;
    carbohydrates_100g?: number;
    proteins_100g?: number;
    salt_100g?: number;
  };
  labels: string[];
}

export interface ProductDetails {
  code: string;
  product_name?: string;
  image_url?: string;
  brands?: string;
  ingredients_text?: string;
  categories?: string;
  nutrition_grades?: string;
  nutriments?: Record<string, number | string | undefined>;
}

export interface ProductsResponse {
  count: number;
  page: number;
  page_count: number;
  page_size: number;
  products: Product[];
}

export interface Category {
  id: string;
  name: string;
  products: number;
}

export type SortOption = "name-asc" | "name-desc" | "grade-asc" | "grade-desc";
