"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, KeyRound, LogOut, Newspaper, NotebookPen } from "lucide-react";
import { resetAccountPassword, revokeAccountSessions, setAccountNote, setMembersAccess } from "@/app/devpucallpa/actions";
import { Card, CardHead } from "./ui";
import Modal from "./Modal";

/** Herramientas del equipo para mantener las cuentas en orden. */
export default function AccountTools({ id, name, noMembers, note }: { id: string; name: string; noMembers: boolean; note: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState<null | "reset" | "out">(null);
  const [temp, setTemp] = useState("");
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState(note);
  const [savedNote, setSavedNote] = useState(false);
  const run = (fn: () => Promise<unknown>) => start(async () => { await fn(); router.refresh(); });

  return (
    <Card>
      <CardHead title="Control de la cuenta" />
      <div className="vacc__tools">
        <div className="vacc__tool">
          <span className="vacc__ticon"><Newspaper /></span>
          <div>
            <b>Noticias para miembros</b>
            <p>{noMembers ? "Restringidas: ve solo el inicio de esas notas, como un visitante." : "Puede leer las notas completas para miembros."}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!noMembers}
            aria-label="Acceso a noticias para miembros"
            className={`vacc__switch ${!noMembers ? "is-on" : ""}`}
            disabled={pending}
            onClick={() => run(() => setMembersAccess(id, noMembers))}
          >
            <span />
          </button>
        </div>

        <div className="vacc__tool">
          <span className="vacc__ticon"><KeyRound /></span>
          <div>
            <b>Contraseña temporal</b>
            <p>Para quien olvidó su contraseña. Se cierra su sesión y le das la temporal; luego la cambia en Ajustes.</p>
          </div>
          <button type="button" className="vbtn vbtn--glass vbtn--sm" onClick={() => { setTemp(""); setAsk("reset"); }}>Dar contraseña temporal</button>
        </div>

        <div className="vacc__tool">
          <span className="vacc__ticon"><LogOut /></span>
          <div>
            <b>Cerrar todas sus sesiones</b>
            <p>Si sospechas que alguien más entró a su cuenta. Tendrá que ingresar de nuevo en todos sus dispositivos.</p>
          </div>
          <button type="button" className="vbtn vbtn--glass vbtn--sm" onClick={() => setAsk("out")}>Cerrar sesiones</button>
        </div>

        <div className="vacc__tool vacc__tool--note">
          <span className="vacc__ticon"><NotebookPen /></span>
          <div className="vacc__notebox">
            <b>Nota interna</b>
            <p>Solo la ve el equipo. Por ejemplo: «Pidió ayuda por correo el 10/12».</p>
            <textarea value={text} onChange={(e) => { setText(e.target.value); setSavedNote(false); }} maxLength={1000} rows={3} placeholder="Escribe una nota…" />
            <div className="vacc__notebar">
              {savedNote && <span className="vacc__ok">Nota guardada</span>}
              <button type="button" className="vbtn vbtn--primary vbtn--sm" disabled={pending || text === note} onClick={() => start(async () => { await setAccountNote(id, text); setSavedNote(true); router.refresh(); })}>
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal open={ask === "reset"} onClose={() => setAsk(null)} size="sm" icon={KeyRound} eyebrow="Contraseña temporal" title={temp ? "Entrégasela a la persona" : `¿Dar una contraseña temporal a ${name}?`}>
        <div className="vconfirm">
          {!temp ? (
            <>
              <p>Su contraseña actual deja de funcionar y se cierran sus sesiones. Verás la temporal <b>una sola vez</b>: confirma antes que de verdad es la persona.</p>
              <div className="vconfirm__bar">
                <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
                <button
                  type="button"
                  className="vbtn vbtn--primary"
                  disabled={pending}
                  onClick={() => start(async () => { const r = await resetAccountPassword(id); if ("temp" in r && r.temp) setTemp(r.temp); router.refresh(); })}
                >
                  {pending ? <span className="vspin" /> : <KeyRound />} Generar
                </button>
              </div>
            </>
          ) : (
            <>
              <p>Pásasela por un medio privado. Al ingresar, que la cambie en <b>Mi cuenta → Ajustes → Contraseña</b>. No se volverá a mostrar.</p>
              <div className="vacc__temp">
                <code>{temp}</code>
                <button type="button" className="vbtn vbtn--glass vbtn--sm" onClick={() => { navigator.clipboard?.writeText(temp); setCopied(true); }}><Copy /> {copied ? "Copiada" : "Copiar"}</button>
              </div>
              <div className="vconfirm__bar">
                <button type="button" className="vbtn vbtn--primary" onClick={() => { setAsk(null); setTemp(""); setCopied(false); }}>Listo</button>
              </div>
            </>
          )}
        </div>
      </Modal>

      <Modal open={ask === "out"} onClose={() => setAsk(null)} size="sm" icon={LogOut} eyebrow="Sesiones" title={`¿Cerrar todas las sesiones de ${name}?`}>
        <div className="vconfirm">
          <p>Su cuenta sigue activa; solo tendrá que volver a ingresar con su contraseña (y su huella, si la tiene).</p>
          <div className="vconfirm__bar">
            <button type="button" className="vbtn vbtn--glass" onClick={() => setAsk(null)}>Cancelar</button>
            <button type="button" className="vbtn vbtn--primary" disabled={pending} onClick={() => start(async () => { await revokeAccountSessions(id); setAsk(null); router.refresh(); })}>
              {pending ? <span className="vspin" /> : <LogOut />} Cerrar sesiones
            </button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}
