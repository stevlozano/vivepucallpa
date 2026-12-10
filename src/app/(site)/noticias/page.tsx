import type { Metadata } from "next";
import { NewsPage } from "@/components/News";
import { Closing } from "@/components/Sections";
import { list } from "@/lib/db";
import type { Item } from "@/lib/schema";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Noticias · Vive Pucallpa", description: "Lo que está pasando en Pucallpa." };

/** En la lista nunca viaja el texto completo: solo titular, resumen y foto. */
const teaser = ({ body_es, body_en, ...rest }: Item) => (void body_es, void body_en, rest as Item);

export default async function NoticiasPage() {
  const items = (await list("noticias")).sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? ""))).map(teaser);
  return (
    <main>
      <NewsPage items={items} />
      <Closing />
    </main>
  );
}
