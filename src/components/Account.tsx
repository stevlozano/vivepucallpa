"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { browserSupportsWebAuthn, startAuthentication } from "@simplewebauthn/browser";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useLang } from "./Providers";
import { avatarOf } from "@/lib/avatars";
import Reveal, { SplitTitle, ease } from "./Reveal";
import { notMe, login, passkeyDirectOptions, passkeyDirectVerify, passkeyLoginOptions, passkeyLoginVerify, register, toggleSaved, type AuthState } from "@/app/cuenta-actions";


/* ---------- Ingresar / crear cuenta ---------- */
export function AuthPanel({ next, initial = "register", known = null }: { next: string; initial?: "login" | "register"; known?: { name: string; avatar?: string } | null }) {
  const { t, lang } = useLang();
  const a = t.account;
  const [tab, setTab] = useState(initial);
  const [lState, lAction, lPending] = useActionState<AuthState, FormData>(login, {});
  const [rState, rAction, rPending] = useActionState<AuthState, FormData>(register, {});
  const [skip2, setSkip2] = useState(false);
  useEffect(() => setSkip2(false), [lState.at]);
  return (
    <section className="section container acc">
      <div className="acc__intro">
        <Reveal><p className="kicker">{a.kicker}</p></Reveal>
        <SplitTitle className="h2" text={a.title} key={a.title} />
        <Reveal delay={0.1}><p className="lead" style={{ marginTop: 18 }}>{a.lead}</p></Reveal>
        <ul className="acc__perks">
          {a.perks.map((p, i) => (
            <Reveal as="li" key={p} delay={0.15 + i * 0.06}><span>{String(i + 1).padStart(2, "0")}</span>{p}</Reveal>
          ))}
        </ul>
      </div>

      <Reveal delay={0.1}>
        {known && <Welcome known={known} />}
        <div className="acc__card">
          <div className="acc__tabs" role="tablist">
            {(["register", "login"] as const).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>
                {tab === k && <motion.span layoutId="acc-tab" className="acc__pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span>{k === "login" ? a.tabLogin : a.tabRegister}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="popLayout" initial={false}>
            {tab === "login" && lState.twoStep && !skip2 ? (
              <TwoStep key={`2-${lState.at}`} next={next} onBack={() => setSkip2(true)} />
            ) : tab === "register" ? (
              <motion.form key="r" action={rAction} className="form acc__form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }}>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="next" value={next} />
                <label className="fld fld--full"><span>{a.name}</span><input name="name" required maxLength={60} autoComplete="name" /></label>
                <label className="fld fld--full"><span>{a.email}</span><input name="email" type="email" required autoComplete="email" /></label>
                <label className="fld fld--full"><span>{a.password}</span><input name="password" type="password" required minLength={8} autoComplete="new-password" /><small>{a.passwordHint}</small></label>
                <label className="fld"><span>{a.country}</span><input name="country" maxLength={60} autoComplete="country-name" /></label>
                <label className="fld">
                  <span>{a.kind}</span>
                  <select name="kind" defaultValue="turista">
                    <option value="turista">{a.tourist}</option>
                    <option value="residente">{a.resident}</option>
                  </select>
                </label>
                <label className="check fld--full"><input type="checkbox" name="terms" required /> <span>{a.terms}</span></label>
                {rState.error && <p className="form-err fld--full">{rState.error}</p>}
                <button className="acc__submit fld--full" disabled={rPending}>{rPending ? "…" : a.submitRegister}</button>
              </motion.form>
            ) : (
              <motion.form key="l" action={lAction} className="form acc__form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }}>
                <input type="hidden" name="lang" value={lang} />
                <input type="hidden" name="next" value={next} />
                <FingerprintLogin next={next} />
                <p className="fp__or fld--full"><span>{a.fpOr}</span></p>
                <label className="fld fld--full"><span>{a.email}</span><input name="email" type="email" required autoComplete="email webauthn" /></label>
                <label className="fld fld--full"><span>{a.password}</span><input name="password" type="password" required autoComplete="current-password webauthn" /></label>
                {lState.error && <p className="form-err fld--full">{lState.error}</p>}
                <button className="acc__submit fld--full" disabled={lPending}>{lPending ? "…" : a.submitLogin}</button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------- «Hola de nuevo» en un celular que ya se registró ---------- */
function Welcome({ known }: { known: { name: string; avatar?: string } }) {
  const { t } = useLang();
  const a = t.account;
  const pet = avatarOf(known.avatar);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <div className="acc__hello">
      <span className="acc__hellopet" style={pet ? { background: pet.bg } : undefined}>{pet?.emoji ?? known.name[0]?.toUpperCase()}</span>
      <div>
        <b>{a.welcomeBack}, {known.name}</b>
        <p>{a.welcomeText}</p>
      </div>
      <button type="button" className="acc__notme" disabled={pending} onClick={() => start(async () => { await notMe(); router.refresh(); })}>
        {a.notYou}
      </button>
    </div>
  );
}

/* ---------- Ingresar solo con la huella ---------- */
function FingerprintLogin({ next }: { next: string }) {
  const { t } = useLang();
  const a = t.account;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const go = async () => {
    setErr("");
    if (!browserSupportsWebAuthn()) return setErr(a.me.secUnsupported);
    setBusy(true);
    try {
      const optionsJSON = await passkeyDirectOptions();
      const res = await startAuthentication({ optionsJSON });
      const r = await passkeyDirectVerify(res, next);
      if (r.ok && r.next) return window.location.assign(r.next);
      setErr(r.error === "unknown" ? a.fpUnknown : r.error === "blocked" ? a.fpBlocked : r.error === "expired" ? a.me.twoExpired : a.me.secError);
    } catch (e) {
      const name = (e as Error)?.name;
      setErr(name === "NotAllowedError" || name === "AbortError" ? a.me.secCancelled : a.me.secError);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="fp fld--full">
      <button type="button" className="fp__btn" onClick={go} disabled={busy}>
        <span className="fp__icon"><FpIcon /></span>
        <span>{busy ? "…" : a.fpLogin}</span>
      </button>
      {err && <p className="form-err">{err}</p>}
    </div>
  );
}

const FpIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" /><path d="M14 13.12c0 2.38 0 6.38-1 8.88" /><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" /><path d="M2 12a10 10 0 0 1 18-6" /><path d="M2 16h.01" /><path d="M21.8 16c.2-2 .131-5.354 0-6" /><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" /><path d="M8.65 22c.21-.66.45-1.32.57-2" /><path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
  </svg>
);

/* ---------- Segundo paso: huella ---------- */
function TwoStep({ next, onBack }: { next: string; onBack: () => void }) {
  const { t } = useLang();
  const m = t.account.me;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const go = async () => {
    setErr("");
    if (!browserSupportsWebAuthn()) return setErr(m.secUnsupported);
    setBusy(true);
    try {
      const optionsJSON = await passkeyLoginOptions();
      if (!optionsJSON) return setErr(m.twoExpired);
      const res = await startAuthentication({ optionsJSON });
      const r = await passkeyLoginVerify(res, next);
      if (r.ok && r.next) return window.location.assign(r.next);
      setErr(r.error === "expired" ? m.twoExpired : m.secError);
    } catch (e) {
      const name = (e as Error)?.name;
      setErr(name === "NotAllowedError" || name === "AbortError" ? m.secCancelled : m.secError);
    } finally {
      setBusy(false);
    }
  };
  // Se abre sola la ventana de la huella al llegar a este paso.
  useEffect(() => {
    go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.div key="two" className="two" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }}>
      <motion.span className="two__icon" animate={busy ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={busy ? { repeat: Infinity, duration: 1.4 } : {}}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" /><path d="M14 13.12c0 2.38 0 6.38-1 8.88" /><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" /><path d="M2 12a10 10 0 0 1 18-6" /><path d="M2 16h.01" /><path d="M21.8 16c.2-2 .131-5.354 0-6" /><path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" /><path d="M8.65 22c.21-.66.45-1.32.57-2" /><path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
        </svg>
      </motion.span>
      <h3>{m.twoTitle}</h3>
      <p>{m.twoText}</p>
      {err && <p className="form-err">{err}</p>}
      <button type="button" className="acc__submit" onClick={go} disabled={busy}>{busy ? "…" : m.twoGo}</button>
      <button type="button" className="two__back" onClick={onBack}>← {m.twoBack}</button>
    </motion.div>
  );
}

/* ---------- Botón «Guardar» en eventos y noticias ---------- */
export function SaveButton({ refId, logged, saved: initial, next }: { refId: string; logged: boolean; saved: boolean; next: string }) {
  const { t } = useLang();
  const [saved, setSaved] = useState(initial);
  const [pending, start] = useTransition();
  if (!logged)
    return (
      <Link href={`/cuenta?next=${encodeURIComponent(next)}`} className="savebtn">
        <Heart filled={false} /> {t.account.saveLogin}
      </Link>
    );
  return (
    <button
      type="button"
      className={`savebtn ${saved ? "is-on" : ""}`}
      disabled={pending}
      onClick={() => start(async () => {
        setSaved(!saved);
        const r = await toggleSaved(refId);
        if (r.ok) setSaved(Boolean(r.saved));
      })}
    >
      <Heart filled={saved} /> {saved ? t.account.saved : t.account.save}
    </button>
  );
}

export function Heart({ filled }: { filled: boolean }) {
  return (
    <motion.svg width="18" height="18" viewBox="0 0 24 24" animate={{ scale: filled ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.4 }} aria-hidden>
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.9 4.5c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6 3.9 4.5 7.3C19.5 16.4 12 21 12 21z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </motion.svg>
  );
}
