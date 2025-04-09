"use client";

import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { ProductCard } from "./product-card";
import { searchProducts } from "@/lib/api";
import { Product, SortOption } from "@/lib/types";

interface ProductGridProps {
  searchQuery: string;
  category: string;
  sortOption: string;
}

export function ProductGrid({ searchQuery, category, sortOption }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    loadProducts(1, true);
  }, [searchQuery, category, sortOption]);

  const loadProducts = async (pageNumber: number, reset: boolean = false) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const response = await searchProducts(
        searchQuery,
        category,
        pageNumber,
        24,
        sortOption
      );

      const newProducts = response.products.map((product: any) => ({
        id: product.code,
        code: product.code,
        name: product.product_name,
        image_url: product.image_url,
        categories: product.categories,
        ingredients_text: product.ingredients_text,
        nutrition_grades: product.nutrition_grades,
        nutriments: product.nutriments,
        labels: product.labels,
      }));

      setProducts(reset ? newProducts : [...products, ...newProducts]);
      setHasMore(response.page < response.page_count);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    loadProducts(nextPage);
  };

  return (
    <InfiniteScroll
      dataLength={products.length}
      next={loadMore}
      hasMore={hasMore}
      loader={<div className="text-center py-4">Loading more products...</div>}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.code} product={product} />
        ))}
      </div>
    </InfiniteScroll>
  );
}