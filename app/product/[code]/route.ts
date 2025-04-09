// app/api/products/[code]/route.ts
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { code: string } }
) {
  try {
    // Replace this with your actual data fetching logic
    const product = {
      product_name: "Sample Product",
      image_url: "https://example.com/image.jpg",
      brand: "Sample Brand",
      description: "Sample description",
      price: 99.99,
    };

    return NextResponse.json({ product });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}