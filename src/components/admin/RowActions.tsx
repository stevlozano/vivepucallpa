"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, EyeOff, ExternalLink, Trash2 } from "lucide-react";
import { deleteItem, setStatus } from "@/app/devpucallpa/actions";
import type { ResourceKey } from "@/lib/schema";
import ItemModal from "./ItemModal";
import Modal from "./Modal";

type Ask = null | "hide" | "delete";

export default function RowActions({
  resource,
  id,
  status,
  name,
  publicHref,
  item,
  r2 = false,
}: {
  resource: ResourceKey;
  id: string;
  status: string;
  name?: string;
  publicHref?: string;
  item?: Record<string, unknown> & { id: string };
  r2?: boolean;
}) {
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState<Ask>(null);
  const router = useRouter();
  const run = (fn: () => Promise<void>) =>
    start(async () => {
      await fn();
      setAsk(null);
      router.refresh();
    });
  const label = name ? `«${name}»` : "este elemento";

  return (
    <div className={`vpa-acts ${pending ? "is-busy" : ""}`}>
      {status !== "publicado" ? (
        <button className="vbtn vbtn--primary vbtn--sm" onClick={() => run(() => setStatus(resource, id, "publicado"))}><Check /> Publicar</button>
      ) : (
        <button className="vbtn vbtn--glass vbtn--sm" onClick={() => setAsk("hide")}><EyeOff /> Ocultar</button>
      )}
      {item && <ItemModal resource={resource} r2={r2} item={item} variant="icon" />}
      {publicHref && status === "publicado" && <Link className="vbtn vbtn--icon" href={publicHref} target="_blank" aria-label="Ver en el sitio" title="Ver en el sitio"><ExternalLink /></Link>}
      <button className="vbtn vbtn--icon vbtn--danger" aria-label="Eliminar" title="Eliminar" onClick={() => setAsk("delete")}><Trash2 /></button>

      <Modal open={ask === "hide"} onClose={() => setAsk(null)} size="sm" icon={EyeOff} eyebrow="Ocultar del sitio" title={`¿Ocultar ${label}?`}>
        <div className="vconfirm">
          <p>Deja de verse en la web, pero no se borra: puedes volver a publicarlo cuando quieras.</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--primary" disabled={pending} onClick={() => run(() => setStatus(resource, id, "oculto"))}>
              {pending ? <span className="vspin" /> : <EyeOff />} Ocultar
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={ask === "delete"} onClose={() => setAsk(null)} size="sm" tone="danger" icon={Trash2} eyebrow="Eliminar para siempre" title={`¿Eliminar ${label}?`}>
        <div className="vconfirm">
          <p>Esta acción <b>no se puede deshacer</b>. Si solo quieres quitarlo de la web, usa «Ocultar».</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            {status === "publicado" && (
              <button type="button" className="vbtn vbtn--glass" disabled={pending} onClick={() => run(() => setStatus(resource, id, "oculto"))}><EyeOff /> Mejor ocultar</button>
            )}
            <button type="button" className="vbtn vbtn--delete" disabled={pending} onClick={() => run(() => deleteItem(resource, id))}>
              {pending ? <span className="vspin" /> : <Trash2 />} Eliminar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
