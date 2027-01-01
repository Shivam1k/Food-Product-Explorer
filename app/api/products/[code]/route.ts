import { NextResponse } from "next/server";

const OPEN_FOOD_FACTS_URL = "https://world.openfoodfacts.org/api/v2/product";

interface RouteContext {
  params: {
    code: string;
  };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const code = params.code?.trim();

  if (!code || !/^[a-zA-Z0-9_-]{1,64}$/.test(code)) {
    return NextResponse.json(
      { error: "A valid product code is required." },
      { status: 400 }
    );
  }

  try {
    const fields = [
      "code",
      "product_name",
      "brands",
      "image_url",
      "ingredients_text",
      "categories",
      "nutrition_grades",
      "nutriments",
    ].join(",");

    const response = await fetch(
      `${OPEN_FOOD_FACTS_URL}/${encodeURIComponent(code)}.json?fields=${fields}`,
      {
        headers: {
          "User-Agent": "FoodProductExplorer/0.1",
        },
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        { error: "The product service is temporarily unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (data?.status !== 1 || !data?.product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: data.product });
  } catch (error) {
    console.error("Error fetching product from Open Food Facts:", error);
    return NextResponse.json(
      { error: "Unable to retrieve product details right now." },
      { status: 502 }
    );
  }
}
