import ArticlePage from '@/components/article/ArticlePage/ArticlePage';
import articlesData from '@/data/articlesData';
import { pageLanguage, pageMetadata, seoTexts } from '@/lib/seo';

// ─── Dynamic Metadata ─────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { id } = await params;
  const article = articlesData[id];
  if (!article) return { title: (await seoTexts()).articleNotFound.title };

  const isHebrew = (await pageLanguage()) === 'Hebrew';
  const title = isHebrew ? article.titleHebrew : article.titleEnglish;
  const text = isHebrew ? article.textHebrew : article.textEnglish;
  return pageMetadata({
    title,
    description: text?.slice(0, 160) || title,
    path: `/info/article/${id}`,
    images: article.imagePath ? [{ url: article.imagePath }] : [],
  });
}

// ─── Article Route ────────────────────────────────────────────
export default async function ArticleRoute({ params }) {
  const { id } = await params;
  return <ArticlePage id={id} />;
}