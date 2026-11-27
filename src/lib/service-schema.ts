import { SITE } from "../config/site";
import type { JsonLd } from "./structured-data";

export function buildServiceSchema(input: {
  name: string;
  description: string;
  url: string;
}): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: input.name,
    description: input.description,
    provider: {
      "@type": "LocalBusiness",
      name: SITE.name,
      telephone: SITE.contact.phone || SITE.contact.whatsappNumber,
      address: {
        "@type": "PostalAddress",
        streetAddress: SITE.contact.streetAddress,
        addressLocality: SITE.contact.addressLocality,
        addressCountry: SITE.contact.addressCountry,
      },
      sameAs: [SITE.social.facebook, SITE.social.instagram, SITE.social.tiktok],
    },
    url: input.url,
  };
}
