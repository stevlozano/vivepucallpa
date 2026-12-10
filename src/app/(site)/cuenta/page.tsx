import type { Metadata } from "next";
import { AccountHome, AuthPanel } from "@/components/Account";
import { get } from "@/lib/db";
import { currentUser } from "@/lib/users";
import type { Item } from "@/lib/schema";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mi cuenta · Vive Pucallpa", robots: { index: false } };

export default async function CuentaPage({ searchParams }: { searchParams: Promise<{ next?: string; tab?: string }> }) {
  const { next = "/cuenta", tab } = await searchParams;
  const me = await currentUser();
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/cuenta";
  if (!me) return <main className="acc-page"><AuthPanel next={safeNext} initial={tab === "login" ? "login" : "register"} /></main>;

  const saved = (
    await Promise.all(
      me.saved.map(async (ref) => {
        const [kind, slug] = ref.split(":") as ["eventos" | "noticias", string];
        const item = await get(kind, slug);
        return item ? { kind, item: { ...item, body_es: undefined, body_en: undefined } as Item } : null;
      })
    )
  ).filter((x): x is { kind: "eventos" | "noticias"; item: Item } => Boolean(x));

  return <main className="acc-page"><AccountHome user={{ name: me.name, email: me.email, createdAt: me.createdAt, kind: me.kind, country: me.country }} saved={saved} /></main>;
}
