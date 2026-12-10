import type { Metadata } from "next";
import { PageHero, EventsList } from "@/components/Pages";
import { eventSortKey } from "@/lib/schema";
import Btn from "@/components/Btn";
import { Closing } from "@/components/Sections";
import { list } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Eventos · Vive Pucallpa", description: "Fiestas, ferias y encuentros en Pucallpa." };

export default async function EventosPage() {
  const items = (await list("eventos")).sort((a, b) => eventSortKey(a).localeCompare(eventSortKey(b)));
  return (
    <main>
      <PageHero page="eventos">
        <Btn href="/empresas#registro" variant="achiote" arrow>Publicar un evento</Btn>
      </PageHero>
      <EventsList items={items} />
      <Closing />
    </main>
  );
}
