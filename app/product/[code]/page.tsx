"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { getProduct } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductDetails } from "@/lib/types";

interface Props {
  params: { code: string };
}

const NUTRIENTS = [
  { key: "energy-kcal_100g", label: "Energy", unit: "kcal" },
  { key: "fat_100g", label: "Fat", unit: "g" },
  { key: "carbohydrates_100g", label: "Carbohydrates", unit: "g" },
  { key: "proteins_100g", label: "Protein", unit: "g" },
  { key: "salt_100g", label: "Salt", unit: "g" },
] as const;

export default function ProductPage({ params }: Props) {
  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      setProduct(null);

      try {
        const data = await getProduct(params.code, controller.signal);
        if (!controller.signal.aborted) {
          setProduct(data.product);
        }
      } catch (fetchError) {
        if (!controller.signal.aborted) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : "Failed to load product."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (params.code) {
      void fetchProduct();
    } else {
      setError("Product code is missing.");
      setLoading(false);
    }

    return () => controller.abort();
  }, [params.code, retryCount]);

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <Skeleton className="aspect-square" />
              <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex min-h-[400px] flex-col items-center justify-center space-y-4">
            <p role="alert" className="text-xl text-muted-foreground">
              {error || "Product not found."}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
              className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardContent className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2">
          <div className="relative aspect-square">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.product_name || `Product ${params.code}`}
                fill
                className="rounded-lg object-contain"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted">
                <p className="text-muted-foreground">No image available</p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">
                {product.product_name || "Unnamed product"}
              </h1>
              {product.brands && (
                <p className="text-lg text-muted-foreground">
                  Brand: {product.brands}
                </p>
              )}
              {product.categories && (
                <p className="text-sm text-muted-foreground">
                  {product.categories}
                </p>
              )}
              {product.nutrition_grades && (
                <p className="text-sm">
                  Nutri-Score:{" "}
                  <span className="font-semibold uppercase">
                    {product.nutrition_grades}
                  </span>
                </p>
              )}
            </div>

            {product.ingredients_text && (
              <section>
                <h2 className="mb-2 text-xl font-semibold">Ingredients</h2>
                <p className="text-muted-foreground">
                  {product.ingredients_text}
                </p>
              </section>
            )}

            {product.nutriments && (
              <section>
                <h2 className="mb-2 text-xl font-semibold">
                  Nutrition per 100 g
                </h2>
                <dl className="divide-y rounded-md border">
                  {NUTRIENTS.map(({ key, label, unit }) => {
                    const value = product.nutriments?.[key];
                    if (value === undefined || value === null || value === "") {
                      return null;
                    }

                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-4 px-3 py-2 text-sm"
                      >
                        <dt className="text-muted-foreground">{label}</dt>
                        <dd className="font-medium">
                          {value} {unit}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
