import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandDetail } from "@/components/Pages";
import { get, list } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = await get("marcas", (await params).slug);
  return b ? { title: `${b.name} · Vive Pucallpa`, description: String(b.summary_es || "") } : {};
}

export default async function MarcaPage({ params }: { params: Promise<{ slug: string }> }) {
  const b = await get("marcas", (await params).slug);
  if (!b) notFound();
  const related = (await list("marcas")).filter((x) => x.id !== b.id && x.category === b.category).slice(0, 3);
  return (
    <main>
      <BrandDetail b={b} related={related} />
    </main>
  );
}
