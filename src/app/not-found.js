import NotFound from '@/components/notFound/NotFound';
import { seoTexts } from "@/lib/seo";

export async function generateMetadata() {
  return { title: (await seoTexts()).notFound.title };
}

export default function NotFoundPage() {
  return <NotFound />;
}