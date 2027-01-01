"use client";

import { useState } from "react";
import { ProductGrid } from "@/components/product-grid";
import { ProductFilters } from "@/components/product-filters";
import { ProductSort } from "@/components/product-sort";
import { SearchBar } from "@/components/search-bar";
import type { SortOption } from "@/lib/types";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortOption, setSortOption] = useState<SortOption>("name-asc");

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <SearchBar onSearch={setSearchQuery} />
        <div className="flex gap-4">
          <ProductFilters
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />
          <ProductSort value={sortOption} onValueChange={(value) => setSortOption(value as SortOption)} />
        </div>
      </div>

      <ProductGrid
        searchQuery={searchQuery}
        category={selectedCategory}
        sortOption={sortOption}
      />
    </div>
  );
}
