"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, RotateCcw, Trash2 } from "lucide-react";
import { deleteAccount, setAccountStatus } from "@/app/devpucallpa/actions";
import Modal from "./Modal";

export default function AccountActions({ id, name, status }: { id: string; name: string; status: "activa" | "bloqueada" }) {
  const [ask, setAsk] = useState<null | "block" | "delete">(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = (fn: () => Promise<void>) => start(async () => { await fn(); setAsk(null); router.refresh(); });
  return (
    <div className={`vpa-acts ${pending ? "is-busy" : ""}`}>
      {status === "activa" ? (
        <button className="vbtn vbtn--glass vbtn--sm" onClick={() => setAsk("block")}><Ban /> Suspender</button>
      ) : (
        <button className="vbtn vbtn--primary vbtn--sm" onClick={() => run(() => setAccountStatus(id, "activa"))}><RotateCcw /> Reactivar</button>
      )}
      <button className="vbtn vbtn--icon vbtn--danger" aria-label="Eliminar" title="Eliminar" onClick={() => setAsk("delete")}><Trash2 /></button>

      <Modal open={ask === "block"} onClose={() => setAsk(null)} size="sm" icon={Ban} eyebrow="Suspender cuenta" title={`¿Suspender a ${name}?`}>
        <div className="vconfirm">
          <p>Se cierra su sesión y ya no podrá leer las noticias para miembros ni usar su agenda. Puedes reactivarla cuando quieras.</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--primary" disabled={pending} onClick={() => run(() => setAccountStatus(id, "bloqueada"))}>{pending ? <span className="vspin" /> : <Ban />} Suspender</button>
          </div>
        </div>
      </Modal>
      <Modal open={ask === "delete"} onClose={() => setAsk(null)} size="sm" tone="danger" icon={Trash2} eyebrow="Eliminar cuenta" title={`¿Eliminar la cuenta de ${name}?`}>
        <div className="vconfirm">
          <p>Se borran su correo, su contraseña y su agenda. <b>No se puede deshacer.</b> Si solo quieres quitarle el acceso, usa «Suspender».</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--delete" disabled={pending} onClick={() => run(() => deleteAccount(id))}>{pending ? <span className="vspin" /> : <Trash2 />} Eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
