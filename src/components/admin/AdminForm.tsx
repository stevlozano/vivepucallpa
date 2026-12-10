"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { saveItem, type FormState } from "@/app/devpucallpa/actions";
import { imageSrc, isRemote, type Field } from "@/lib/schema";
import { Check, Images, Upload } from "lucide-react";

type Props = {
  resource: string;
  id: string | null;
  fields: Field[];
  values: Record<string, unknown>;
  gallery: { src: string; alt: string }[];
  r2: boolean;
  modal?: boolean;
  onSaved?: () => void;
  onCancel?: () => void;
};

export default function AdminForm({ resource, id, fields, values, gallery, r2, modal, onSaved, onCancel }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveItem.bind(null, resource, id), {});
  useEffect(() => {
    if (state.ok) onSaved?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.at]);
  return (
    <form action={action} className={modal ? "vpa-form vpa-form--modal" : "vpa-card vpa-form"}>
      {modal && <input type="hidden" name="_modal" value="1" />}
      {fields.filter((f) => f.type !== "checkbox").map((f) => {
        const v = values[f.name];
        const full = f.type === "textarea" || f.type === "image";
        return (
          <div key={f.name} className={`fld ${full ? "fld--full" : ""}`}>
            <label>
              <span>{f.label}{f.required ? " *" : ""}</span>
              {f.type === "textarea" ? (
                <textarea name={f.name} defaultValue={String(v ?? "")} rows={modal ? 3 : 4} required={f.required} />
              ) : f.type === "select" ? (
                <select name={f.name} defaultValue={String(v ?? f.options?.[0]?.value ?? "")} required={f.required}>
                  {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === "image" ? (
                <ImageField name={f.name} initial={String(v ?? "")} gallery={gallery} r2={r2} />
              ) : (
                <input name={f.name} type={f.type === "date" ? "date" : f.type === "url" ? "url" : "text"} defaultValue={String(v ?? "")} required={f.required} />
              )}
            </label>
            {f.help && <small>{f.help}</small>}
          </div>
        );
      })}
      {fields.some((f) => f.type === "checkbox") && (
        <div className="fld--full vtoggles">
          {fields.filter((f) => f.type === "checkbox").map((f) => (
            <label key={f.name} className="vtoggle">
              <span>{f.label}</span>
              <input type="checkbox" role="switch" name={f.name} defaultChecked={Boolean(values[f.name])} />
              <i aria-hidden />
            </label>
          ))}
        </div>
      )}
      {state?.error && <p className="vpa-err fld--full">{state.error}</p>}
      <div className="fld--full vpa-form__bar">
        {onCancel && <button type="button" className="vbtn vbtn--glass vbtn--lg" onClick={onCancel}>Cancelar</button>}
        <button type="submit" className="vbtn vbtn--primary vbtn--lg" disabled={pending}>
          {pending ? <span className="vspin" /> : <Check />} {pending ? "Guardando…" : id ? "Guardar cambios" : "Crear"}
        </button>
      </div>
    </form>
  );
}

/** Foto: elegir de la galería, pegar una URL o subirla directo a R2 con una URL firmada. */
function ImageField({ name, initial, gallery, r2 }: { name: string; initial: string; gallery: { src: string; alt: string }[]; r2: boolean }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("");

  async function upload(file: File) {
    setStatus("Preparando…");
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentType: file.type, size: file.size }),
    });
    const data = await res.json();
    if (!res.ok) return setStatus(data.error ?? "No se pudo preparar la subida");
    setStatus("Subiendo…");
    const put = await fetch(data.url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
    if (!put.ok) return setStatus("La subida falló. Revisa el CORS del bucket.");
    setValue(data.key);
    setStatus("Foto subida ✓");
  }

  return (
    <div className="imgf">
      <input type="hidden" name={name} value={value} />
      <div className="imgf__preview">
        <Image src={imageSrc(value)} unoptimized={isRemote(value)} alt="" fill sizes="240px" style={{ objectFit: "cover" }} />
      </div>
      <div className="imgf__tools">
        <button type="button" className="vbtn vbtn--glass vbtn--sm" onClick={() => setOpen(!open)}><Images /> {open ? "Cerrar galería" : "Elegir de la galería"}</button>
        {r2 ? (
          <label className="vbtn vbtn--glass vbtn--sm">
            <Upload /> Subir foto
            <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
        ) : (
          <span className="imgf__hint">Para subir fotos propias, configura Cloudflare R2 en .env.local.</span>
        )}
        <input className="imgf__url" placeholder="…o pega una URL https://" value={value.startsWith("http") ? value : ""} onChange={(e) => setValue(e.target.value)} />
        {status && <span className="imgf__status">{status}</span>}
      </div>
      {open && (
        <div className="imgf__gallery">
          {gallery.map((g) => (
            <button type="button" key={g.src} className={value === g.src ? "is-sel" : ""} onClick={() => { setValue(g.src); setOpen(false); }} title={g.alt}>
              <Image src={g.src} alt={g.alt} fill sizes="120px" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
