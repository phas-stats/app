import { mainMetadata } from "@/components/Metadata";
import FAQ from "./components/Client";

export async function generateMetadata() {
  return {
    ...mainMetadata,
    title: "FAQ - Phas Stats",
    description: "Frequently Asked Questions for Phas Stats website",
    alternates: {
      canonical: "/faq",
    },
  };
}

export default function FAQPage(){
  return <FAQ />;
}
