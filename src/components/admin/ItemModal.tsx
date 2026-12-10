"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus } from "lucide-react";
import { newLabel, resources, type ResourceKey } from "@/lib/schema";
import { photos } from "@/lib/photos";
import AdminForm from "./AdminForm";
import Modal from "./Modal";

const gallery = photos.map((p) => ({ src: `/fotos/${p.slug}.webp`, alt: p.alt }));

/** Crear (sin item) o editar (con item) en un modal, sin salir de la pantalla. */
export default function ItemModal({
  resource,
  r2,
  item,
  label,
  variant = "primary",
}: {
  resource: ResourceKey;
  r2: boolean;
  item?: Record<string, unknown> & { id: string };
  label?: string;
  variant?: "primary" | "glass" | "icon";
}) {
  const r = resources[resource];
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const editing = Boolean(item);
  const title = editing ? String(item!.name || item!.title_es || `Editar ${r.singular}`) : newLabel(resource);

  const saved = () => {
    setOpen(false);
    if (editing) router.refresh();
    else {
      router.push(`/devpucallpa/${resource}?ok=1`);
      router.refresh();
    }
  };

  return (
    <>
      {variant === "icon" ? (
        <button type="button" className="vbtn vbtn--icon" onClick={() => setOpen(true)} aria-label="Editar" title="Editar"><Pencil /></button>
      ) : (
        <button type="button" className={`vbtn vbtn--${variant} ${variant === "glass" ? "vbtn--sm" : ""}`} onClick={() => setOpen(true)}>
          <Plus /> {label ?? newLabel(resource)}
        </button>
      )}
      <Modal open={open} onClose={() => setOpen(false)} eyebrow={editing ? `Editar · ${r.label}` : r.label} title={title} icon={editing ? Pencil : Plus}>
        <AdminForm
          resource={resource}
          id={item?.id ?? null}
          fields={r.fields}
          values={item ?? {}}
          gallery={gallery}
          r2={r2}
          modal
          onSaved={saved}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </>
  );
}
