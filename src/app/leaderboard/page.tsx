import { mainMetadata } from "@/components/Metadata";
import Leaderboard from "./components/Client";
import { Suspense } from "react";

export async function generateMetadata() {
  return {
    ...mainMetadata,
    title: "Leaderboard - Phas Stats",
    description:
      "Global leaderboard page of Phasmophobia players. Compare your statistics with other users.",
    alternates: {
      canonical: "/leaderboard",
    },
  };
}

export default function LeaderboardPage() {
  return (
    <Suspense>
      <Leaderboard />
    </Suspense>
  );
}
