"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ban, Fingerprint, RotateCcw, Trash2 } from "lucide-react";
import { clearAccountPasskeys, deleteAccount, setAccountStatus } from "@/app/devpucallpa/actions";
import Modal from "./Modal";

export default function AccountActions({ id, name, status, keys = 0, afterDelete }: { id: string; name: string; status: "activa" | "bloqueada"; keys?: number; afterDelete?: string }) {
  const [ask, setAsk] = useState<null | "block" | "delete" | "keys">(null);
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
      {keys > 0 && (
        <button className="vbtn vbtn--icon" aria-label="Quitar huella" title="Quitar verificación con huella" onClick={() => setAsk("keys")}><Fingerprint /></button>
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
      <Modal open={ask === "keys"} onClose={() => setAsk(null)} size="sm" icon={Fingerprint} eyebrow="Verificación en 2 pasos" title={`¿Quitar la huella de ${name}?`}>
        <div className="vconfirm">
          <p>Úsalo solo si perdió su celular y confirmaste que es la persona (por ejemplo, escribiéndole a su correo). Podrá entrar solo con su contraseña y volver a activar la huella desde Ajustes.</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--primary" disabled={pending} onClick={() => run(() => clearAccountPasskeys(id))}>{pending ? <span className="vspin" /> : <Fingerprint />} Quitar huella ({keys})</button>
          </div>
        </div>
      </Modal>
      <Modal open={ask === "delete"} onClose={() => setAsk(null)} size="sm" tone="danger" icon={Trash2} eyebrow="Eliminar cuenta" title={`¿Eliminar la cuenta de ${name}?`}>
        <div className="vconfirm">
          <p>Se borran su correo, su contraseña y su agenda. <b>No se puede deshacer.</b> Si solo quieres quitarle el acceso, usa «Suspender».</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--delete" disabled={pending} onClick={() => start(async () => { await deleteAccount(id); setAsk(null); if (afterDelete) router.push(afterDelete); else router.refresh(); })}>{pending ? <span className="vspin" /> : <Trash2 />} Eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
