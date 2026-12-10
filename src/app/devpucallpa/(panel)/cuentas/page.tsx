import { Ban, Users, UserCheck } from "lucide-react";
import { listAccounts } from "@/lib/db";
import { Card, CardHead, PageHeader, StatGrid, ago } from "@/components/admin/ui";
import Link from "next/link";
import AccountActions from "@/components/admin/AccountActions";
import { avatarOf } from "@/lib/avatars";

export const dynamic = "force-dynamic";

export default async function Cuentas({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const all = await listAccounts();
  const items = all.filter((a) => !q || `${a.name} ${a.email}`.toLowerCase().includes(q.toLowerCase()));
  const week = Date.now() - 7 * 864e5;
  return (
    <>
      <PageHeader title="Cuentas" description="Turistas y residentes que crearon su cuenta en el sitio. Toca una cuenta para ver todo su detalle: datos, agenda, dispositivos, notas y herramientas de control." />
      <StatGrid
        items={[
          { label: "Cuentas", value: all.length, icon: Users, hint: `${all.filter((a) => a.kind === "turista").length} turistas · ${all.filter((a) => a.kind === "residente").length} residentes` },
          { label: "Nuevas esta semana", value: all.filter((a) => Date.parse(a.createdAt) > week).length, icon: UserCheck },
          { label: "Suspendidas", value: all.filter((a) => a.status === "bloqueada").length, icon: Ban },
        ]}
      />
      <form className="vsearch vpa-mt" action="/devpucallpa/cuentas">
        <input name="q" defaultValue={q} placeholder="Buscar por nombre o correo…" aria-label="Buscar cuentas" />
      </form>
      <Card className="vpa-mt">
        <CardHead title={`${items.length} ${items.length === 1 ? "cuenta" : "cuentas"}`} />
        {items.length === 0 ? (
          <p className="vpa-empty">{all.length ? "Nadie con ese nombre o correo." : "Aún no se ha registrado nadie. El botón «Únete» está en el menú del sitio."}</p>
        ) : (
          <ul className="vpa-rows">
            {items.map((a) => (
              <li key={a.id} className="vpa-row">
                <span className="vpa-avatar" style={avatarOf(a.avatar) ? { background: avatarOf(a.avatar)!.bg, fontSize: 20 } : undefined}>{avatarOf(a.avatar)?.emoji ?? a.name.trim()[0]?.toUpperCase()}</span>
                <Link href={`/devpucallpa/cuentas/${a.id}`} className="vpa-row__main vacc__link">
                  <b>{a.name}</b>
                  <span>
                    {a.email} · {a.kind === "residente" ? "residente" : "turista"}
                    {a.country ? ` · ${a.country}` : ""} · {a.saved.length} guardados · se unió {ago(a.createdAt)}
                    {a.lastLogin ? ` · último ingreso ${ago(a.lastLogin)}` : ""}
                    {a.passkeys?.length ? ` · huella activada` : ""}
                    {a.noMembers ? ` · sin noticias para miembros` : ""}
                    {a.note ? ` · tiene nota` : ""}
                  </span>
                </Link>
                <span className={`vchip-st ${a.status === "activa" ? "is-publicado" : "is-oculto"}`}>{a.status === "activa" ? "Activa" : "Suspendida"}</span>
                <AccountActions id={a.id} name={a.name} status={a.status} keys={a.passkeys?.length ?? 0} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
