import type { Metadata } from "next";
import { AuthPanel } from "@/components/Account";
import { AccountHome } from "@/components/AccountHome";
import { get } from "@/lib/db";
import { currentUser, knownDevice } from "@/lib/users";
import type { Item } from "@/lib/schema";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mi cuenta · Vive Pucallpa", robots: { index: false } };

export default async function CuentaPage({ searchParams }: { searchParams: Promise<{ next?: string; tab?: string }> }) {
  const { next = "/cuenta", tab } = await searchParams;
  const me = await currentUser();
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/cuenta";
  if (!me) {
    // Si este celular ya se registró antes, se abre en «Ingresar» y saluda por su nombre.
    const known = await knownDevice();
    const initial = tab === "login" || (known && tab !== "register") ? "login" : "register";
    return <main className="acc-page"><AuthPanel next={safeNext} initial={initial} known={known} /></main>;
  }

  const saved = (
    await Promise.all(
      me.saved.map(async (ref) => {
        const [kind, slug] = ref.split(":") as ["eventos" | "noticias", string];
        const item = await get(kind, slug);
        return item ? { kind, item: { ...item, body_es: undefined, body_en: undefined } as Item } : null;
      })
    )
  ).filter((x): x is { kind: "eventos" | "noticias"; item: Item } => Boolean(x));

  return <main className="acc-page"><AccountHome user={{ name: me.name, email: me.email, createdAt: me.createdAt, kind: me.kind, country: me.country, lang: me.lang, avatar: me.avatar, noMembers: me.noMembers, passkeys: (me.passkeys ?? []).map(({ id, device, createdAt, lastUsed }) => ({ id, device, createdAt, lastUsed })) }} saved={saved} /></main>;
}
