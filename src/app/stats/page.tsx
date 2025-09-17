import { mainMetadata } from "@/components/Metadata";
import AnonymousStats from "./components/Client";

export async function generateMetadata() {
  return {
    ...mainMetadata,
    title: "Your Stats - Phas Stats",
    description: "View your Phasmophobia statistics",
    alternates: {
      canonical: "/stats/anonymous",
    },
  };
}

export default function AnonymousStatsPage() {
  return <AnonymousStats />;
}
