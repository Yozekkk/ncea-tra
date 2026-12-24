import { getService } from "./services";

export const SITE_URL = "https://www.ncea-studio.com";
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

type JsonLd = Record<string, unknown>;

export function pageHead({
  title,
  description,
  path,
  image,
  imageAlt,
  jsonLd,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  jsonLd?: JsonLd[];
}) {
  const url = SITE_URL + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      ...(image
        ? [
            { property: "og:image", content: SITE_URL + image },
            { property: "og:image:alt", content: imageAlt ?? title },
            { name: "twitter:image", content: SITE_URL + image },
          ]
        : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: (jsonLd ?? []).map((item) => ({
      type: "application/ld+json",
      // Экранируем «<», чтобы текст объявления не мог закрыть тег script.
      children: JSON.stringify({ "@context": "https://schema.org", ...item }).replace(
        /</g,
        "\\u003c",
      ),
    })),
  };
}

export function breadcrumbs(items: [name: string, path: string][]): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}

export const ORGANIZATION: JsonLd = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "NCEA",
  alternateName: "NCEA Studio",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/images/brand/ncea-logo-mark.png`,
  sameAs: [
    "https://t.me/ncea_official",
    "https://www.tiktok.com/@ncea_argentia",
    "https://www.tiktok.com/@ncea_kreativ",
  ],
};

export function serviceSchema(service: {
  name: string;
  description: string;
  path: string;
  image?: string;
  offer?: { amount: number | null; currency: string; from: boolean };
}): JsonLd {
  return {
    "@type": "Service",
    name: service.name,
    description: service.description,
    url: SITE_URL + service.path,
    ...(service.image ? { image: SITE_URL + service.image } : {}),
    provider: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "NCEA",
      url: `${SITE_URL}/`,
    },
    ...(service.offer && service.offer.amount !== null
      ? {
          offers: service.offer.from
            ? {
                "@type": "Offer",
                priceSpecification: {
                  "@type": "PriceSpecification",
                  minPrice: service.offer.amount,
                  priceCurrency: service.offer.currency,
                },
              }
            : {
                "@type": "Offer",
                price: service.offer.amount,
                priceCurrency: service.offer.currency,
              },
        }
      : {}),
  };
}

export function serviceHead(id: string) {
  const service = getService(id);
  return pageHead({
    title: `${service.title} — NCEA`,
    description: service.desc,
    path: service.path,
    jsonLd: [
      serviceSchema({ name: service.title, description: service.desc, path: service.path }),
      breadcrumbs([
        ["Главная", "/"],
        ["Услуги", "/services"],
        [service.title, service.path],
      ]),
    ],
  });
}
