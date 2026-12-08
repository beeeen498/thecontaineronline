import { getProductByHandle, getAllProducts } from '@/lib/catalog';
import ItemPage from '@/components/item/ItemPage/ItemPage';
import { notFound } from 'next/navigation';
import Script from 'next/script';
import { toJsonLd } from '@/lib/jsonLd';
import { pageLanguage, pageMetadata, seoTexts } from '@/lib/seo';

// Product name and description in the page's language (English if
// the Hebrew field is empty in Shopify)
function productTexts(product, language) {
  return language === 'Hebrew'
    ? { name: product.hebrewName || product.englishName, description: product.hebrewDescription || product.englishDescription }
    : { name: product.englishName, description: product.englishDescription };
}

// ─── Dynamic Metadata ─────────────────────────────────────────
export async function generateMetadata({ params }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  // Missing products show the not-found page, marked noindex. The status
  // stays 200: loading.js starts the response first (Next.js docs:
  // loading.js → Status codes). Junk addresses never reach Shopify
  // (src/lib/productHandle.js).
  if (!product) notFound();

  const seo = await seoTexts();
  const { name, description } = productTexts(product, await pageLanguage());
  return pageMetadata({
    title: name,
    description: description || `${name} — ${seo.availableAt}`,
    path: `/item/${handle}`,
    images: product.images?.[0] ? [{ url: product.images[0] }] : [],
  });
}

// ─── Item Route ───────────────────────────────────────────────
export default async function ItemRoute({ params }) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) notFound();

  const allProducts = await getAllProducts();
  const relatedProducts = allProducts.filter(p =>
    p.categoryEnglish === product.categoryEnglish &&
    p.handle !== product.handle
  );

  // ─── JSON-LD (escaped: src/lib/jsonLd.js) ────────────────
  const language = await pageLanguage();
  const isHebrew = language === 'Hebrew';
  const { name, description } = productTexts(product, language);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image: product.images || [],
    brand: {
      '@type': 'Brand',
      name: product.brand || 'The Container',
    },
    offers: {
      '@type': 'Offer',
      url: `https://thecontaineronline.com/item/${product.handle}`,
      // Hebrew pages show ₪ (Israel price), English pages $ (global)
      priceCurrency: isHebrew ? 'ILS' : 'USD',
      price: isHebrew ? product.israelPrice : product.globalPrice,
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'The Container',
      },
    },
  };

  return (
    <>
      <Script
        id="product-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <ItemPage product={product} relatedProducts={relatedProducts} />
    </>
  );
}