import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, CalendarDays, Clock, Inbox, Languages, Map as MapIcon, MapPin, Store } from "lucide-react";
import { counts, list } from "@/lib/db";
import { businessCategories, imageSrc, isRemote, type Item } from "@/lib/schema";
import RowActions from "@/components/admin/RowActions";
import ItemModal from "@/components/admin/ItemModal";
import { Card, CardHead, MoreLink, PageHeader, StatGrid, StatusChip, ago } from "@/components/admin/ui";

const KIND: Record<string, { label: string; path: string }> = {
  marcas: { label: "Marca", path: "marcas" },
  lugares: { label: "Lugar", path: "lugares" },
  eventos: { label: "Evento", path: "eventos" },
};

export default async function Dashboard() {
  const [c, marcas, lugares, eventos] = await Promise.all([
    counts(),
    list("marcas", { all: true }),
    list("lugares", { all: true }),
    list("eventos", { all: true }),
  ]);
  const pending = marcas.filter((m) => m.status === "pendiente");
  const published = marcas.filter((m) => m.status === "publicado");
  const onMap = [...marcas, ...lugares].filter((i) => i.lat && i.lng).length;
  const today = new Date().toISOString().slice(0, 10);
  const next = eventos.filter((e) => e.status === "publicado" && String(e.date) >= today).sort((a, b) => String(a.date).localeCompare(String(b.date)))[0];

  const byCat = businessCategories
    .map((cat) => ({ ...cat, n: published.filter((m) => m.category === cat.value).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n);
  const top = byCat[0]?.n ?? 1;

  const feed = [
    ...marcas.map((i) => ({ i, k: "marcas" })),
    ...lugares.map((i) => ({ i, k: "lugares" })),
    ...eventos.map((i) => ({ i, k: "eventos" })),
  ]
    .sort((a, b) => String(b.i.updatedAt).localeCompare(String(a.i.updatedAt)))
    .slice(0, 8);

  const name = (i: Item) => String(i.name || i.title_es);
  const r2 = Boolean(process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID);

  return (
    <>
      <PageHeader
        title="Resumen general"
        description="Todo Vive Pucallpa en un vistazo: negocios, lugares, eventos y solicitudes por revisar."
        action={<a href="/" target="_blank" rel="noreferrer" className="vbtn vbtn--glass">Ver sitio ↗</a>}
      />

      <StatGrid
        items={[
          { label: "Marcas publicadas", value: c.marcas.publicado, icon: Store, hint: `${c.marcas.total} registradas en total` },
          { label: "Solicitudes", value: c.marcas.pendiente, icon: Inbox, hint: c.marcas.pendiente ? "Esperan tu revisión" : "Todo al día", tone: c.marcas.pendiente ? "alert" : undefined },
          { label: "Lugares y sabores", value: c.lugares.publicado, icon: MapPin, hint: `${c.lugares.total} en total` },
          { label: "Eventos", value: c.eventos.publicado, icon: CalendarDays, hint: `${c.eventos.total} en total` },
          { label: "En el mapa", value: onMap, icon: MapIcon, hint: "Con latitud y longitud" },
          { label: "Atienden en inglés", value: published.filter((m) => m.english).length, icon: Languages },
          { label: "Verificadas", value: published.filter((m) => m.verified).length, icon: BadgeCheck },
          { label: "Próximo evento", value: next ? String(next.date).slice(5).split("-").reverse().join("/") : "—", icon: Clock, hint: next ? String(next.title_es) : "Sin fechas próximas" },
        ]}
      />

      <div className="vpa-split">
        <Card>
          <CardHead title="Solicitudes de negocios">
            <span className="vpa-note">Llegan desde el formulario de /empresas</span>
          </CardHead>
          {pending.length === 0 ? (
            <p className="vpa-empty">No hay solicitudes nuevas. 🎉</p>
          ) : (
            <ul className="vpa-rows">
              {pending.map((m) => (
                <li key={m.id} className="vpa-row vpa-row--tall">
                  <div className="vpa-thumb"><Image src={imageSrc(m.image)} unoptimized={isRemote(m.image)} alt="" fill sizes="48px" style={{ objectFit: "cover" }} /></div>
                  <div className="vpa-row__main">
                    <Link href={`/devpucallpa/marcas/${m.id}`}><b>{name(m)}</b></Link>
                    <span>
                      {businessCategories.find((x) => x.value === m.category)?.label} · plan {String(m.plan ?? "gratuita")}
                      {m.whatsapp ? ` · WhatsApp ${m.whatsapp}` : ""}
                    </span>
                    {m.summary_es && <p>{String(m.summary_es)}</p>}
                  </div>
                  <RowActions resource="marcas" id={m.id} status={m.status} name={name(m)} item={m} r2={r2} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHead title="Marcas por categoría"><MoreLink href="/devpucallpa/marcas">Ver todo</MoreLink></CardHead>
          <ul className="vpa-bars">
            {byCat.length === 0 && <li className="vpa-empty">Aún no hay marcas publicadas.</li>}
            {byCat.map((x) => (
              <li key={x.value}>
                <span className="vpa-bars__fill" style={{ width: `${(x.n / top) * 100}%` }} />
                <span className="vpa-bars__txt"><span>{x.label}</span><b>{x.n}</b></span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="vpa-mt">
        <CardHead title="Últimos movimientos">
          <div className="vpa-quick">
            <ItemModal resource="marcas" r2={r2} label="Marca" variant="glass" />
            <ItemModal resource="lugares" r2={r2} label="Lugar" variant="glass" />
            <ItemModal resource="eventos" r2={r2} label="Evento" variant="glass" />
          </div>
        </CardHead>
        <ul className="vpa-feed">
          {feed.map(({ i, k }) => (
            <li key={`${k}-${i.id}`}>
              <Link href={`/devpucallpa/${KIND[k].path}/${i.id}`}>
                <span className={`vpa-feed__dot is-${i.status}`} />
                <span className="vpa-feed__kind">{KIND[k].label}</span>
                <span className="vpa-feed__name">{name(i)}</span>
                <StatusChip status={i.status} />
                <span className="vpa-feed__ago">{ago(String(i.updatedAt))}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
