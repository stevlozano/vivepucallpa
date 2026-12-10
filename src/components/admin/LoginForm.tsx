"use client";

import { useActionState, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { login, type FormState } from "@/app/devpucallpa/actions";
import { Symbol } from "../Logo";
import SlideToSubmit from "./SlideToSubmit";

/** Login oscuro dividido (como la consola de Jarry Style), con la paleta de Vive Pucallpa. */
export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  const formRef = useRef<HTMLFormElement>(null);
  const [show, setShow] = useState(false);
  const [seen, setSeen] = useState<FormState>(state);
  const [shake, setShake] = useState(0);
  if (state !== seen) {
    setSeen(state);
    if (state.error) setShake((n) => n + 1);
  }

  return (
    <main className="vlogin">
      <section className="vlogin__side">
        <form key={shake} ref={formRef} action={action} className={`vlogin__form ${shake ? "vpa-shake" : ""}`}>
          <div className="vlogin__head">
            <Link href="/" className="vlogin__brand">
              <span className="vlogin__mark"><Symbol size={26} tone="color" /></span>
              <span>
                <b>Vive Pucallpa</b>
                <small>Consola · devpucallpa</small>
              </span>
            </Link>
            <h1>Ingresar</h1>
          </div>
          <p className="vlogin__lead">Consola de la plataforma.<br />Solo el equipo de Vive Pucallpa entra aquí.</p>

          <div className="vlogin__pw">
            <input aria-label="Contraseña" name="password" placeholder="Contraseña" type={show ? "text" : "password"} required autoFocus autoComplete="current-password" />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}>
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {state.error && <p className="vlogin__err">{state.error}</p>}

          <p className="vlogin__sep">Solo personal autorizado</p>
          <button type="submit" hidden />
          <SlideToSubmit label="Ingresar" loading={pending} onComplete={() => formRef.current?.requestSubmit()} />
        </form>
      </section>

      <section className="vlogin__art">
        <div className="vlogin__frame">
          <Image src="/fotos/mirador-puerto-callao.webp" alt="" fill sizes="55vw" priority style={{ objectFit: "cover" }} />
          <div className="vlogin__shade" />
          <p>
            <small>Marcas · Lugares · Eventos · Mapa</small>
            <span>Toda la ciudad, <em className="serif-i">bajo control.</em></span>
          </p>
        </div>
      </section>
    </main>
  );
}
