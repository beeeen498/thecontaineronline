// ─── SEO meta tags in the visitor's language (server only) ────
// The language comes from the cookie; without one (new visitors and
// Google) it's DEFAULT_LANGUAGE, Hebrew. Texts: translations → seo.
import { cookies } from "next/headers";
import { LANGUAGES, LANGUAGE_COOKIE, DEFAULT_LANGUAGE } from "@/lib/language";
import { translations } from "@/translations";

const SITE_URL = "https://thecontaineronline.com";

export async function pageLanguage() {
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  return LANGUAGES.includes(saved) ? saved : DEFAULT_LANGUAGE;
}

export async function seoTexts() {
  return translations[(await pageLanguage()).toLowerCase()].seo;
}

// Meta tags for one page. `title` and `description` are already in the
// page's language; `path` is the page's address, e.g. "/art".
export async function pageMetadata({ title, description, path, images, robots }) {
  const seo = await seoTexts();
  return {
    title,
    description,
    ...(path && { alternates: { canonical: path } }),
    ...(robots && { robots }),
    openGraph: {
      title: `${title} | ${seo.siteName}`,
      description,
      siteName: seo.siteName,
      locale: seo.locale,
      type: "website",
      ...(path && { url: `${SITE_URL}${path}` }),
      ...(images && { images }),
    },
  };
}

// For the fixed pages whose texts are in translations → seo → key
export async function staticPageMetadata(key, path, extra = {}) {
  const { title, description } = (await seoTexts())[key];
  return pageMetadata({ title, description, path, ...extra });
}
