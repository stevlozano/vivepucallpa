import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { list } from "@/lib/db";
import { businessCategories, imageSrc, isRemote, placeTypes, resources, type ResourceKey } from "@/lib/schema";
import RowActions from "@/components/admin/RowActions";
import AdminFilters from "@/components/admin/AdminFilters";
import ItemModal from "@/components/admin/ItemModal";
import { Card, CardHead, PageHeader, StatusChip, ago } from "@/components/admin/ui";

const DESC: Record<ResourceKey, string> = {
  marcas: "Los negocios registrados en Vive Pucallpa. Publica las solicitudes nuevas, edita sus datos o quítalos del sitio.",
  lugares: "Lugares, platos y cultura que aparecen en Explorar, Gastronomía y Cultura.",
  eventos: "La agenda de la ciudad. Solo se muestran los publicados.",
  noticias: "Lo que pasa en la ciudad. Elige en cada nota si la lee todo el mundo o solo los miembros con cuenta.",
};

export default async function ResourceList({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ q?: string; estado?: string; ok?: string }>;
}) {
  const { resource } = await params;
  if (!(resource in resources)) notFound();
  const key = resource as ResourceKey;
  const { q = "", estado = "", ok } = await searchParams;
  const all = await list(key, { all: true });
  const tally = { "": all.length, publicado: 0, pendiente: 0, oculto: 0 } as Record<string, number>;
  all.forEach((i) => (tally[i.status] = (tally[i.status] ?? 0) + 1));
  const items = all.filter(
    (i) =>
      (!estado || i.status === estado) &&
      (!q || String(i.name || i.title_es || "").toLowerCase().includes(q.toLowerCase()))
  );
  const r = resources[key];
  const r2 = Boolean(process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID);
  const sub = (i: (typeof items)[number]) =>
    key === "marcas"
      ? `${businessCategories.find((c) => c.value === i.category)?.label ?? ""} · plan ${i.plan ?? "gratuita"}`
      : key === "lugares"
      ? placeTypes.find((p) => p.value === i.type)?.label ?? ""
      : key === "noticias"
      ? [i.date, i.tag, i.access === "miembros" ? "solo miembros" : "pública"].filter(Boolean).join(" · ")
      : [i.date, i.when, i.place].filter(Boolean).join(" · ");
  const publicHref = (i: (typeof items)[number]) => (key === "marcas" ? `/marcas/${i.slug}` : key === "lugares" ? `/lugar/${i.slug}` : `/${key}/${i.slug}`);

  return (
    <>
      <PageHeader
        title={r.label}
        description={DESC[key]}
        action={
          <ItemModal resource={key} r2={r2} />
        }
      />
      {ok && <p className="vpa-toast">Guardado ✓ Ya está actualizado en el sitio.</p>}
      <AdminFilters q={q} estado={estado} tally={tally} />
      <Card>
        <CardHead title={`${items.length} ${items.length === 1 ? "resultado" : "resultados"}`} />
        {items.length === 0 ? (
          <p className="vpa-empty">Nada por aquí con esos filtros.</p>
        ) : (
          <ul className="vpa-rows">
            {items.map((i) => (
              <li key={i.id} className="vpa-row">
                <div className="vpa-thumb"><Image src={imageSrc(i.image)} unoptimized={isRemote(i.image)} alt="" fill sizes="48px" style={{ objectFit: "cover" }} /></div>
                <div className="vpa-row__main">
                  <Link href={`/devpucallpa/${key}/${i.id}`}><b>{String(i.name || i.title_es)}</b></Link>
                  <span>
                    {sub(i)}
                    {i.sample ? " · ejemplo" : ""}
                    {i.lat && i.lng ? " · en el mapa" : ""}
                    {` · ${ago(String(i.updatedAt))}`}
                  </span>
                </div>
                <StatusChip status={i.status} />
                <RowActions resource={key} id={i.id} status={i.status} name={String(i.name || i.title_es)} publicHref={publicHref(i)} item={i} r2={r2} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
