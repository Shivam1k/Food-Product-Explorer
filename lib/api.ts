const API_BASE_URL = "https://world.openfoodfacts.org/api/v2";

export async function searchProducts(
  query: string = "",
  category: string = "",
  page: number = 1,
  pageSize: number = 24,
  sort: string = "product_name"
) {
  const params = new URLSearchParams({
    fields: "code,product_name,image_url,categories,ingredients_text,nutrition_grades,nutriments,labels",
    page_size: pageSize.toString(),
    page: page.toString(),
  });

  if (query) {
    params.append("search", query);
  }

  if (category && category !== "all") {
    params.append("categories_tags", category);
  }

  const response = await fetch(`${API_BASE_URL}/search?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

// lib/api.ts
// lib/api.ts
export async function getProduct(code: string) {
  try {
    const response = await fetch(`/api/products/${code}`);
    if (!response.ok) {
      throw new Error('Failed to fetch product');
    }
    const data = await response.json();
    
    // Validate the response data
    if (!data || !data.product) {
      throw new Error('Invalid product data');
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
}

export async function getCategories() {
  try {
    const response = await fetch(`${API_BASE_URL}/categories?sort_by=products&page_size=100`);
    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { tags: [] }; // Return empty tags array as fallback
  }
}