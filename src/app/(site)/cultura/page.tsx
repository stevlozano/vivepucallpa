import type { Metadata } from "next";
import { PageHero, PlaceGrid } from "@/components/Pages";
import { People, Closing } from "@/components/Sections";
import { list } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Cultura · Vive Pucallpa", description: "Arte, artesanía, fiestas y tradiciones de Pucallpa y Ucayali." };

export default async function CulturaPage() {
  const items = await list("lugares", { where: { type: "cultura" } });
  return (
    <main>
      <PageHero page="cultura" />
      <PlaceGrid items={items} />
      <People />
      <Closing />
    </main>
  );
}
