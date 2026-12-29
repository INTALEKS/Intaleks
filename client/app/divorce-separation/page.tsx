import type { Metadata } from "next";
import DivorceSeparationLanding from "./DivorceSeparationLanding";

const title = "Business Valuation Guidance for Divorce & Separation | Intaleks";
const description =
  "Understand how a business could affect your property settlement. Get the free Divorce & Business Valuation Survival Kit and learn what to check before you agree.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.intaleks.com/divorce-separation" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: "https://www.intaleks.com/divorce-separation",
    siteName: "Intaleks",
    title,
    description,
    images: [
      {
        url: "/divorce-separation/survival-kit-cover.jpg",
        alt: "The Divorce & Business Valuation Survival Kit",
      },
    ],
  },
};

export default function DivorceSeparationPage() {
  return <DivorceSeparationLanding />;
}
