import type { Metadata } from "next";
import { PageHero, PlaceGrid, BrandsDirectory } from "@/components/Pages";
import { SectionTitle } from "@/components/SectionTitle";
import { Closing } from "@/components/Sections";
import { list } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Gastronomía · Vive Pucallpa", description: "Juane, tacacho, mercados y restaurantes de Pucallpa." };

export default async function GastronomiaPage() {
  const [platos, marcas] = await Promise.all([list("lugares", { where: { type: "gastronomia" } }), list("marcas")]);
  const comer = marcas.filter((m) => m.category === "restaurante" || m.category === "cafe");
  return (
    <main>
      <PageHero page="gastronomia" />
      <PlaceGrid items={platos} />
      {comer.length > 0 && (
        <>
          <SectionTitle k="food" />
          <BrandsDirectory items={comer} fixedCategory={["restaurante", "cafe"]} />
        </>
      )}
      <Closing />
    </main>
  );
}
