import React from "react";
import { Metadata } from "next";
import { mainMetadata } from "@/components/Metadata";
import FailedSteamAuth from "./components/Client";

export async function generateMetadata(): Promise<Metadata> {
  return {
    ...mainMetadata,
    title: "Auth Failed - Phas Stats",
    description: "Failed to authenticate with Steam",
    alternates: {
      canonical: "/auth/failed",
    },
  };
}

export default function FailedAuthPage() {
  return (
    <FailedSteamAuth />
  );
}