const API_BASE_URL = "https://world.openfoodfacts.org/api/v2";
const SEARCH_API_URL = "https://world.openfoodfacts.org/cgi/search.pl";

export async function searchProducts(
  query: string = "",
  category: string = "",
  page: number = 1,
  pageSize: number = 24,
  signal?: AbortSignal
) {
  const params = new URLSearchParams({
    action: "process",
    json: "1",
    search_simple: "1",
    page: String(page),
    page_size: String(pageSize),
    fields:
      "code,product_name,image_url,categories,ingredients_text,nutrition_grades,nutriments,labels",
  });

  const normalizedQuery = query.trim();
  if (normalizedQuery) {
    params.set("search_terms", normalizedQuery);
  }

  if (category && category !== "all") {
    params.set("tagtype_0", "categories");
    params.set("tag_contains_0", "contains");
    params.set("tag_0", category);
  }

  const response = await fetch(`${SEARCH_API_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (${response.status})`);
  }

  return response.json();
}

export async function getProduct(code: string, signal?: AbortSignal) {
  const response = await fetch(`/api/products/${encodeURIComponent(code)}`, {
    signal,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "Failed to fetch product");
  }

  if (!data?.product) {
    throw new Error("Product not found");
  }

  return data as { product: import("./types").ProductDetails };
}

export async function getCategories() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/categories?sort_by=products&page_size=100`
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch categories (${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching categories:", error);
    return { tags: [] };
  }
}
