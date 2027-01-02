import type { Metadata } from "next";
import SellingBusinessFrame from "./SellingBusinessFrame";

const title = "What Is Your Business Really Worth? | Intaleks";
const description =
  "Planning to sell or retire? Get the free guide to understanding your business value, or a $495 online business valuation from Intaleks.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.intaleks.com/selling-a-business" },
  openGraph: {
    type: "website",
    locale: "en_AU",
    url: "https://www.intaleks.com/selling-a-business",
    siteName: "Intaleks",
    title,
    description,
    images: [
      {
        url: "/selling-a-business/images/selling-guide-cover.jpg",
        alt: "What is your business really worth? A Practical Guide to Understanding Your Business Value",
      },
    ],
  },
};

export default function SellingBusinessPage() {
  return <SellingBusinessFrame />;
}
