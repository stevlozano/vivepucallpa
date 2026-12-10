import type { Metadata } from "next";
import { PageHero, BrandsDirectory } from "@/components/Pages";
import Btn from "@/components/Btn";
import { Plans } from "@/components/Sections";
import { list } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Marcas registradas · Vive Pucallpa", description: "Restaurantes, tiendas, hospedajes y servicios registrados en Vive Pucallpa." };

export default async function MarcasPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const items = await list("marcas");
  return (
    <main>
      <PageHero page="marcas">
        <Btn href="/empresas#registro" variant="achiote" arrow>Registrar mi negocio</Btn>
      </PageHero>
      <BrandsDirectory items={items} initialQuery={q} />
      <Plans />
    </main>
  );
}
