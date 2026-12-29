import type { Metadata } from "next";
import FamilyLawyersLanding from "./FamilyLawyersLanding";

const title = "Business Valuation Guidance for Family Lawyers | Intaleks";
const description =
  "Help clients prepare for property settlement discussions with a practical guide and a preliminary online business valuation from Intaleks.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.intaleks.com/family-lawyers" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: "https://www.intaleks.com/family-lawyers",
    siteName: "Intaleks",
    title,
    description,
    images: [{ url: "/family-lawyers/lawyers-guide-cover.jpg", alt: "The Family Lawyer's Guide to Business Valuations" }],
  },
};

export default function FamilyLawyersPage() {
  return <FamilyLawyersLanding />;
}
