import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceDetail } from "@/components/Pages";
import { get, list } from "@/lib/db";

export const dynamic = "force-dynamic";

const back: Record<string, { href: string; label: string }> = {
  lugares: { href: "/explorar", label: "Explorar" },
  gastronomia: { href: "/gastronomia", label: "Gastronomía" },
  cultura: { href: "/cultura", label: "Cultura" },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await get("lugares", (await params).slug);
  return p ? { title: `${p.name} · Vive Pucallpa`, description: String(p.summary_es || "") } : {};
}

export default async function LugarPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get("lugares", (await params).slug);
  if (!p) notFound();
  const related = (await list("lugares", { where: { type: String(p.type) } })).filter((x) => x.id !== p.id).slice(0, 3);
  const b = back[String(p.type)] ?? back.lugares;
  return (
    <main>
      <PlaceDetail item={p} related={related} backHref={b.href} backLabel={b.label} />
    </main>
  );
}
