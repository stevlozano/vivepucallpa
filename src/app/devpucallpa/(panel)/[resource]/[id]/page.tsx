import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { get } from "@/lib/db";
import { newLabel, resources, type ResourceKey } from "@/lib/schema";
import { photos } from "@/lib/photos";
import AdminForm from "@/components/admin/AdminForm";
import { PageHeader, StatusChip } from "@/components/admin/ui";

// /devpucallpa/<recurso>/nuevo crea; /devpucallpa/<recurso>/<id> edita.
export default async function EditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await params;
  if (!(resource in resources)) notFound();
  const key = resource as ResourceKey;
  const isNew = id === "nuevo";
  const item = isNew ? null : await get(key, id, { all: true });
  if (!isNew && !item) notFound();
  const r = resources[key];
  const r2 = Boolean(process.env.R2_BUCKET && process.env.R2_ACCOUNT_ID);
  return (
    <>
      <PageHeader
        back={<Link href={`/devpucallpa/${key}`} className="vbtn vbtn--glass vbtn--sm vpa-back"><ArrowLeft /> {r.label}</Link>}
        title={isNew ? newLabel(key) : String(item!.name || item!.title_es)}
        description={isNew ? "Completa los datos y guarda. Los campos con * son obligatorios." : "Los cambios se ven en el sitio apenas guardas."}
        action={item ? <StatusChip status={item.status} /> : undefined}
      />
      <AdminForm
        resource={key}
        id={isNew ? null : item!.id}
        fields={r.fields}
        values={item ?? {}}
        gallery={photos.map((p) => ({ src: `/fotos/${p.slug}.webp`, alt: p.alt }))}
        r2={r2}
      />
    </>
  );
}
