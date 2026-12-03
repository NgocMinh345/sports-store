import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProductById, PRODUCTS } from "@/lib/data";

// Static export cần liệt kê trước mọi id sản phẩm để sinh trang tĩnh.
export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export default function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const product = getProductById(params.id);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}
