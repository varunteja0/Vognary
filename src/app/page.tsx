import { SupplierLanding } from "./shortages/supplier-landing";

export const revalidate = 3600;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://www.vognary.com/#software",
  name: "Vognary",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Supplier Revenue Protection",
  operatingSystem: "Web",
  url: "https://www.vognary.com/",
  description: "Review buyer deductions against shipment records, receipts and reversals in a sample supplier ledger. No uploads or sign-in.",
  featureList: [
    "Sample shipment and receipt comparison",
    "Deduction review after partial reversals",
    "Example invoices with source rows",
  ],
  provider: {
    "@type": "Organization",
    "@id": "https://www.vognary.com/#organization",
    name: "Vognary",
    url: "https://www.vognary.com/",
    email: "support@vognary.com",
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: "support@vognary.com",
        url: "https://www.vognary.com/contact",
        availableLanguage: ["English"],
      },
      {
        "@type": "ContactPoint",
        contactType: "security",
        email: "security@vognary.com",
        url: "https://www.vognary.com/.well-known/security.txt",
        availableLanguage: ["English"],
      },
    ],
    address: {
      "@type": "PostalAddress",
      addressCountry: "IN",
    },
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SupplierLanding />
    </>
  );
}
