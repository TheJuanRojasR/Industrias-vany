import { SITE } from "../config/site";

export type JsonLd = Record<string, unknown>;

export function buildProductSchema(input: {
  name: string;
  description: string;
  category: string;
  productType: string;
  url: string;
  images?: string[];
  reference?: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    category: `${input.category} / ${input.productType}`,
    brand: {
      "@type": "Brand",
      name: SITE.name,
    },
    ...(input.reference ? { sku: input.reference } : {}),
    ...(input.images?.length ? { image: input.images } : {}),
    url: input.url,
  };
}

export function buildFaqSchema(items: ReadonlyArray<{ question: string; answer: string }>): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildLocalBusinessSchema(input: { url: string }): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: SITE.name,
    description: SITE.description,
    url: input.url,
    telephone: SITE.contact.phone || SITE.contact.whatsappNumber,
    email: SITE.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.contact.streetAddress,
      addressLocality: SITE.contact.addressLocality,
      addressCountry: SITE.contact.addressCountry,
    },
    areaServed: "CO",
    sameAs: [SITE.social.facebook, SITE.social.instagram, SITE.social.tiktok],
  };
}
