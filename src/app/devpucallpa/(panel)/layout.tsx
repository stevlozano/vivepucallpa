import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import { counts } from "@/lib/db";

export const metadata: Metadata = { title: "devpucallpa · Vive Pucallpa" };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const c = await counts();
  return (
    <AdminShell
      pending={c.marcas.pendiente + c.lugares.pendiente + c.eventos.pendiente + c.noticias.pendiente}
      counts={{ marcas: c.marcas.total, lugares: c.lugares.total, eventos: c.eventos.total, noticias: c.noticias.total, cuentas: c.cuentas.total }}
    >
      {children}
    </AdminShell>
  );
}
