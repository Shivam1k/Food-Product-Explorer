"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import { ProductCard } from "./product-card";
import { searchProducts } from "@/lib/api";
import type { Product, SortOption } from "@/lib/types";

const PAGE_SIZE = 24;
const NUTRITION_GRADE_RANK: Record<string, number> = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
};

interface ProductGridProps {
  searchQuery: string;
  category: string;
  sortOption: SortOption;
}

export function ProductGrid({
  searchQuery,
  category,
  sortOption,
}: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const loadingRef = useRef(false);

  const loadProducts = useCallback(
    async (pageNumber: number, reset = false) => {
      if (loadingRef.current) return;

      const controller = new AbortController();
      requestRef.current = controller;
      loadingRef.current = true;
      setIsLoading(true);

      try {
        const response = await searchProducts(
          searchQuery,
          category,
          pageNumber,
          PAGE_SIZE,
          controller.signal
        );

        if (controller.signal.aborted) return;

        const responseProducts = Array.isArray(response.products)
          ? response.products
          : [];

        const newProducts: Product[] = responseProducts
          .filter((product: any) => product?.code)
          .map((product: any) => ({
            id: String(product.code),
            code: String(product.code),
            name: product.product_name || "Unnamed product",
            image_url: product.image_url || "",
            categories: Array.isArray(product.categories)
              ? product.categories
              : [],
            ingredients_text: product.ingredients_text || "",
            nutrition_grades: product.nutrition_grades || "",
            nutriments: product.nutriments || {},
            labels: Array.isArray(product.labels) ? product.labels : [],
          }));

        setProducts((currentProducts) =>
          reset ? newProducts : [...currentProducts, ...newProducts]
        );

        const totalProducts = Number(
          response.count ?? response.products_count
        );
        const hasTotalCount = Number.isFinite(totalProducts);
        setHasMore(
          hasTotalCount
            ? pageNumber * PAGE_SIZE < totalProducts
            : newProducts.length === PAGE_SIZE
        );
        setPage(pageNumber);
        setError(null);
      } catch (loadError) {
        if (!controller.signal.aborted) {
          console.error("Error loading products:", loadError);
          setError("Products could not be loaded. Please try again.");
        }
      } finally {
        if (requestRef.current === controller) {
          requestRef.current = null;
          loadingRef.current = false;
          setIsLoading(false);
        }
      }
    },
    [searchQuery, category]
  );

  useEffect(() => {
    requestRef.current?.abort();
    loadingRef.current = false;
    setProducts([]);
    setPage(1);
    setHasMore(true);
    setError(null);
    void loadProducts(1, true);

    return () => {
      requestRef.current?.abort();
    };
  }, [loadProducts]);

  const loadMore = () => {
    if (loadingRef.current || !hasMore) return;
    void loadProducts(page + 1);
  };

  const sortedProducts = useMemo(() => {
    return [...products].sort((first, second) => {
      if (sortOption === "name-asc" || sortOption === "name-desc") {
        const result = first.name.localeCompare(second.name, undefined, {
          sensitivity: "base",
        });
        return sortOption === "name-asc" ? result : -result;
      }

      const firstGrade =
        NUTRITION_GRADE_RANK[first.nutrition_grades?.toLowerCase()] ?? 99;
      const secondGrade =
        NUTRITION_GRADE_RANK[second.nutrition_grades?.toLowerCase()] ?? 99;
      const result = firstGrade - secondGrade;
      return sortOption === "grade-asc" ? result : -result;
    });
  }, [products, sortOption]);

  return (
    <div>
      {error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 p-4 text-sm"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadProducts(1, true)}
            disabled={isLoading}
            className="font-medium underline underline-offset-4 disabled:opacity-50"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && sortedProducts.length === 0 && (
        <p className="py-8 text-center text-muted-foreground">
          No products found.
        </p>
      )}

      <InfiniteScroll
        dataLength={products.length}
        next={loadMore}
        hasMore={hasMore}
        loader={
          <div className="py-4 text-center" aria-live="polite">
            Loading more products...
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard key={product.code} product={product} />
          ))}
        </div>
      </InfiniteScroll>
    </div>
  );
}
