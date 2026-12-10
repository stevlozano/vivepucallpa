import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsDetail } from "@/components/News";
import { Closing } from "@/components/Sections";
import { get } from "@/lib/db";
import { currentUser } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = await get("noticias", slug);
  return e ? { title: `${e.title_es} · Vive Pucallpa`, description: String(e.summary_es ?? "") } : {};
}

export default async function NoticiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [e, me] = await Promise.all([get("noticias", slug), currentUser()]);
  if (!e) notFound();
  const locked = e.access === "miembros" && (!me || Boolean(me.noMembers));
  // Restringida y sin sesión: el texto completo no sale del servidor.
  const item = locked ? { ...e, body_es: undefined, body_en: undefined } : e;
  return (
    <>
      <NewsDetail e={item} locked={locked} logged={Boolean(me)} saved={Boolean(me?.saved.includes(`noticias:${slug}`))} />
      <Closing />
    </>
  );
}
