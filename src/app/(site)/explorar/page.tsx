import type { Metadata } from "next";
import { PageHero, PlaceGrid } from "@/components/Pages";
import { CityExplore, MapPreview, Closing } from "@/components/Sections";
import { list } from "@/lib/db";
import { dbMapPoints } from "@/lib/mapServer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Explorar Pucallpa · Vive Pucallpa", description: "Lagunas, miradores, plazas y el río Ucayali: los lugares de Pucallpa." };

export default async function ExplorarPage() {
  const [items, points] = await Promise.all([list("lugares", { where: { type: "lugares" } }), dbMapPoints()]);
  return (
    <main>
      <PageHero page="explorar" />
      <PlaceGrid items={items} />
      <MapPreview points={points} />
      <CityExplore />
      <Closing />
    </main>
  );
}
