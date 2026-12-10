import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Fingerprint, Globe, KeyRound, Mail, MapPin, Newspaper, ShieldCheck, User } from "lucide-react";
import { findAccount, get } from "@/lib/db";
import { avatarOf } from "@/lib/avatars";
import { tr } from "@/lib/schema";
import { Card, CardHead, PageHeader, ago } from "@/components/admin/ui";
import AccountActions from "@/components/admin/AccountActions";
import AccountTools from "@/components/admin/AccountTools";

export const dynamic = "force-dynamic";

const fecha = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("es-PE", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "America/Lima" }) : "—";

export default async function CuentaDetalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await findAccount({ id });
  if (!a) notFound();
  const pet = avatarOf(a.avatar);
  const saved = (
    await Promise.all(
      a.saved.map(async (ref) => {
        const [kind, slug] = ref.split(":") as ["eventos" | "noticias", string];
        const item = await get(kind, slug, { all: true });
        return { ref, kind, slug, title: item ? tr(item, "title", "es") : null };
      })
    )
  );

  const rows: [React.ComponentType, string, React.ReactNode][] = [
    [Mail, "Correo", a.email],
    [User, "Tipo", a.kind === "residente" ? "Residente" : "Turista o de paso"],
    [MapPin, "País de origen", a.country || "—"],
    [Globe, "Idioma preferido", a.lang === "en" ? "English" : "Español"],
    [CalendarDays, "Se unió", fecha(a.createdAt)],
    [CalendarDays, "Último ingreso", a.lastLogin ? `${fecha(a.lastLogin)} (${ago(a.lastLogin)})` : "Aún no vuelve a ingresar"],
    [KeyRound, "Contraseña", a.passwordResetAt ? `Cifrada · temporal entregada ${ago(a.passwordResetAt)}` : "Cifrada · solo la persona la conoce"],
    [Fingerprint, "Verificación en 2 pasos", a.passkeys?.length ? `Activada · ${a.passkeys.length} ${a.passkeys.length === 1 ? "dispositivo" : "dispositivos"}` : "Desactivada"],
    [Newspaper, "Noticias para miembros", a.noMembers ? "Restringidas por el equipo" : "Con acceso"],
    [ShieldCheck, "Estado", a.status === "activa" ? "Activa" : "Suspendida"],
  ];

  return (
    <>
      <PageHeader
        back={<Link href="/devpucallpa/cuentas" className="vbtn vbtn--glass vbtn--sm vpa-back"><ArrowLeft /> Cuentas</Link>}
        title={a.name}
        description={`${a.email} · ${a.kind === "residente" ? "residente" : "turista"}${a.country ? ` · ${a.country}` : ""}`}
        action={<AccountActions id={a.id} name={a.name} status={a.status} keys={a.passkeys?.length ?? 0} afterDelete="/devpucallpa/cuentas" />}
      />

      <div className="vacc">
        <Card className="vacc__who">
          <span className="vacc__pet" style={pet ? { background: pet.bg } : undefined}>{pet?.emoji ?? a.name.trim()[0]?.toUpperCase()}</span>
          <div>
            <b>{a.name}</b>
            <span>{pet ? `Animalito: ${pet.es}` : "Sin animalito (usa sus iniciales)"}</span>
            <div className="vacc__chips">
              <span className={`vchip-st ${a.status === "activa" ? "is-publicado" : "is-oculto"}`}>{a.status === "activa" ? "Activa" : "Suspendida"}</span>
              {a.passkeys?.length ? <span className="vchip-st is-publicado">Huella activada</span> : null}
              {a.noMembers ? <span className="vchip-st is-pendiente">Sin noticias para miembros</span> : null}
            </div>
          </div>
        </Card>

        <Card>
          <CardHead title="Datos de la cuenta" />
          <dl className="vacc__dl">
            {rows.map(([Icon, k, v]) => (
              <div key={k}>
                <dt><Icon /> {k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="vacc__note">
            Las contraseñas se guardan cifradas de forma que nadie puede leerlas, ni siquiera desde este panel (así, si alguien robara la base de datos, tampoco las vería). Si la persona la olvidó, usa «Dar contraseña temporal».
          </p>
        </Card>

        <AccountTools id={a.id} name={a.name} noMembers={Boolean(a.noMembers)} note={a.note ?? ""} />

        <Card>
          <CardHead title={`Su agenda · ${saved.length}`} />
          {saved.length === 0 ? (
            <p className="vpa-empty">Todavía no guarda eventos ni noticias.</p>
          ) : (
            <ul className="vpa-rows">
              {saved.map((s) => (
                <li key={s.ref} className="vpa-row">
                  <span className="vpa-avatar">{s.kind === "eventos" ? <CalendarDays /> : <Newspaper />}</span>
                  <div className="vpa-row__main">
                    <b>{s.title ?? "(ya no existe)"}</b>
                    <span>{s.kind === "eventos" ? "Evento" : "Noticia"} · /{s.kind}/{s.slug}</span>
                  </div>
                  {s.title && <a className="vbtn vbtn--glass vbtn--sm" href={`/${s.kind}/${s.slug}`} target="_blank" rel="noreferrer">Ver</a>}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHead title="Dispositivos con huella" />
          {!a.passkeys?.length ? (
            <p className="vpa-empty">No activó la verificación en 2 pasos.</p>
          ) : (
            <ul className="vpa-rows">
              {a.passkeys.map((p) => (
                <li key={p.id} className="vpa-row">
                  <span className="vpa-avatar"><Fingerprint /></span>
                  <div className="vpa-row__main">
                    <b>{p.device}</b>
                    <span>Agregado {ago(p.createdAt)}{p.lastUsed ? ` · usado ${ago(p.lastUsed)}` : " · aún sin usar"}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
