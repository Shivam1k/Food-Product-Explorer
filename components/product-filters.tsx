"use client";

import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { getCategories } from "@/lib/api";

interface Category {
  id: string;
  name: string;
  products: number;
}

interface ProductFiltersProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function ProductFilters({
  selectedCategory,
  onCategoryChange,
}: ProductFiltersProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getCategories();
        if (response && response.tags) {
          const formattedCategories = response.tags
            .filter((tag: any) => tag.id && tag.name && tag.products > 1000) // Only include categories with significant products
            .map((tag: any) => ({
              id: tag.id,
              name: tag.name.replace(/-/g, " ").replace(/_/g, " "),
              products: tag.products,
            }))
            .sort((a: Category, b: Category) => b.products - a.products)
            .slice(0, 20); // Limit to top 20 categories
          setCategories(formattedCategories);
        }
      } catch (error) {
        console.error("Error loading categories:", error);
        setCategories([]); // Set empty array on error
      } finally {
        setIsLoading(false);
      }
    };

    loadCategories();
  }, []);

  return (
    <Select value={selectedCategory} onValueChange={onCategoryChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Select category" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Categories</SelectItem>
        {categories.map((category) => (
          <SelectItem key={category.id} value={category.id}>
            {category.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}