import type { Metadata } from "next";
import { PageHero } from "@/components/Pages";
import { Guide, Questions, Network, Closing } from "@/components/Sections";

export const metadata: Metadata = { title: "Vivir en Pucallpa · Vive Pucallpa", description: "Guía práctica para extranjeros y recién llegados a Pucallpa." };

export default function VivirPage() {
  return (
    <main>
      <PageHero page="vivir" />
      <Questions />
      <Guide />
      <Network />
      <Closing />
    </main>
  );
}
