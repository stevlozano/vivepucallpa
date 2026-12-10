import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EventDetail } from "@/components/Pages";
import { Closing } from "@/components/Sections";
import { get, list } from "@/lib/db";
import { currentUser } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = await get("eventos", slug);
  return e ? { title: `${e.title_es} · Vive Pucallpa`, description: String(e.summary_es ?? "") } : {};
}

export default async function EventoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [e, me] = await Promise.all([get("eventos", slug), currentUser()]);
  if (!e) notFound();
  const related = (await list("eventos")).filter((x) => x.id !== e.id).slice(0, 3);
  return (
    <>
      <EventDetail e={e} related={related} logged={Boolean(me)} saved={Boolean(me?.saved.includes(`eventos:${slug}`))} />
      <Closing />
    </>
  );
}
