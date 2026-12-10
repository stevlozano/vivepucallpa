"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useLang } from "./Providers";
import Reveal, { SplitTitle, ease } from "./Reveal";
import { login, logoutUser, register, toggleSaved, type AuthState } from "@/app/cuenta-actions";
import { useInstall } from "./InstallApp";
import { imageSrc, isRemote, tr, type Item } from "@/lib/schema";

/* ---------- Ingresar / crear cuenta ---------- */
export function AuthPanel({ next, initial = "register" }: { next: string; initial?: "login" | "register" }) {
  const { t, lang } = useLang();
  const a = t.account;
  const [tab, setTab] = useState(initial);
  const [lState, lAction, lPending] = useActionState<AuthState, FormData>(login, {});
  const [rState, rAction, rPending] = useActionState<AuthState, FormData>(register, {});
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
        <div className="acc__card">
          <div className="acc__tabs" role="tablist">
            {(["register", "login"] as const).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>
                {tab === k && <motion.span layoutId="acc-tab" className="acc__pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span>{k === "login" ? a.tabLogin : a.tabRegister}</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            {tab === "register" ? (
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
                <label className="fld fld--full"><span>{a.email}</span><input name="email" type="email" required autoComplete="email" /></label>
                <label className="fld fld--full"><span>{a.password}</span><input name="password" type="password" required autoComplete="current-password" /></label>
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

/* ---------- Perfil y agenda ---------- */
export function AccountHome({ user, saved }: { user: { name: string; email: string; createdAt: string; kind?: string; country?: string }; saved: { kind: "eventos" | "noticias"; item: Item }[] }) {
  const { t, lang } = useLang();
  const a = t.account;
  const { canInstall, install } = useInstall();
  const since = new Date(user.createdAt).toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { month: "long", year: "numeric" });
  return (
    <section className="section container acc acc--home">
      <div className="acc__intro">
        <Reveal><p className="kicker">{a.kicker}</p></Reveal>
        <SplitTitle className="h2" text={`${a.hello}, ${user.name.split(" ")[0]}.`} key={user.name} />
        <Reveal delay={0.1}>
          <p className="lead" style={{ marginTop: 14 }}>
            {a.since} {since}
            {user.kind ? ` · ${user.kind === "residente" ? a.resident : a.tourist}` : ""}
            {user.country ? ` · ${user.country}` : ""}
          </p>
        </Reveal>
        <div className="acc__actions">
          {canInstall && <button className="acc__ghost" onClick={install}>{a.install}</button>}
          <Link href="/noticias" className="acc__ghost">{t.news.all}</Link>
          <form action={logoutUser}><button className="acc__ghost acc__ghost--out">{a.logout}</button></form>
        </div>
      </div>
      <div>
        <h3 className="acc__h3">{a.agenda}</h3>
        {saved.length === 0 ? (
          <div className="acc__empty">
            <p>{a.agendaEmpty}</p>
            <Link href="/eventos" className="acc__submit">{a.explore}</Link>
          </div>
        ) : (
          <ul className="acc__list">
            {saved.map(({ kind, item }, i) => (
              <Reveal as="li" key={item.id} delay={i * 0.05}>
                <Link href={`/${kind}/${item.slug}`} className="acc__row">
                  <span className="acc__thumb"><Image src={imageSrc(item.image)} unoptimized={isRemote(item.image)} alt="" fill sizes="64px" style={{ objectFit: "cover" }} /></span>
                  <span className="acc__rowmain">
                    <small>{kind === "eventos" ? t.nav.events : t.news.nav}{item.when ? ` · ${item.when}` : item.date ? ` · ${item.date}` : ""}</small>
                    <b>{tr(item, "title", lang)}</b>
                  </span>
                  <span aria-hidden>↗</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </section>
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

function Heart({ filled }: { filled: boolean }) {
  return (
    <motion.svg width="18" height="18" viewBox="0 0 24 24" animate={{ scale: filled ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.4 }} aria-hidden>
      <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.9 4.5c2.1 0 3.6 1.1 5.1 3 1.5-1.9 3-3 5.1-3 3.9 0 6 3.9 4.5 7.3C19.5 16.4 12 21 12 21z" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </motion.svg>
  );
}
