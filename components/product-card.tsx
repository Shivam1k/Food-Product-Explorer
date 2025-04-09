import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/types";
import { Card, CardContent, CardHeader } from "./ui/card";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/product/${product.code}`}>
      <Card className="h-full transition-transform hover:scale-105">
        <CardHeader className="p-4">
          <div className="relative aspect-square">
            <Image
              src={product.image_url || "https://via.placeholder.com/300"}
              alt={product.name || "Product image"}
              fill
              className="rounded-md object-cover"
            />
            {product.nutrition_grades && (
              <div className={`nutrition-grade nutrition-grade-${product.nutrition_grades.toLowerCase()} absolute right-2 top-2`}>
                {product.nutrition_grades.toUpperCase()}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <h3 className="font-semibold line-clamp-2">{product.name}</h3>
          {product.categories && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-1">
              {Array.isArray(product.categories) ? product.categories.join(", ") : ""}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}