"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useLang } from "./Providers";
import Reveal, { ease } from "./Reveal";
import { Heart } from "./Account";
import { useInstall } from "./InstallApp";
import { browserSupportsWebAuthn, startRegistration } from "@simplewebauthn/browser";
import { AVATARS, avatarOf } from "@/lib/avatars";
import {
  passkeyAddOptions,
  passkeyAddVerify,
  passkeyRemove,
  setAvatar,
  changeEmail,
  changePassword,
  deleteMyAccount,
  logoutUser,
  toggleSaved,
  updateProfile,
  type SettingsState,
} from "@/app/cuenta-actions";
import { imageSrc, isRemote, tr, type Item } from "@/lib/schema";

export type Me = {
  name: string;
  email: string;
  createdAt: string;
  kind?: string;
  country?: string;
  lang?: "es" | "en";
  avatar?: string;
  noMembers?: boolean;
  passkeys: { id: string; device: string; createdAt: string; lastUsed?: string }[];
};
type Saved = { kind: "eventos" | "noticias"; item: Item };

/* ---------- Mi cuenta: portada, resumen, agenda y ajustes ---------- */
export function AccountHome({ user, saved }: { user: Me; saved: Saved[] }) {
  const { t, lang } = useLang();
  const a = t.account;
  const m = a.me;
  const { canInstall, install } = useInstall();
  const [tab, setTab] = useState<"agenda" | "ajustes">("agenda");
  const [picker, setPicker] = useState(false);
  const [jump, setJump] = useState<{ id: string; at: number } | null>(null);

  /** «Editar perfil»: abre Ajustes, baja hasta el perfil y deja el cursor en el nombre. */
  const editProfile = () => {
    setTab("ajustes");
    setJump({ id: "me-profile", at: Date.now() });
  };
  const goSecurity = () => {
    setTab("ajustes");
    setJump({ id: "me-security", at: Date.now() });
  };
  useEffect(() => {
    if (!jump) return;
    const t = setTimeout(() => {
      const el = document.getElementById(jump.id);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - 100;
      const lenis = (window as Window & { vpScroll?: { scrollTo: (y: number, o?: object) => void } }).vpScroll;
      if (lenis) lenis.scrollTo(top, { duration: 1 });
      else window.scrollTo({ top, behavior: "smooth" });
      if (jump.id === "me-profile") setTimeout(() => el.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true }), 900);
    }, 120);
    return () => clearTimeout(t);
  }, [jump]);
  const pet = avatarOf(user.avatar);
  const since = new Date(user.createdAt).toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { month: "long", year: "numeric" });
  const first = user.name.trim().split(/\s+/)[0] ?? "";
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const nEv = saved.filter((s) => s.kind === "eventos").length;

  return (
    <section className="section container me">
      {/* Portada */}
      <Reveal>
        <header className="me__cover">
          <Image src="/fotos/puerto-callao-aereo.webp" alt="" fill sizes="(max-width: 1200px) 100vw, 1200px" priority style={{ objectFit: "cover" }} />
          <div className="me__shade" />
          <div className="me__who">
            <motion.button
              type="button"
              className={`me__avatar ${pet ? "me__avatar--pet" : ""}`}
              style={pet ? { background: pet.bg } : undefined}
              onClick={() => setPicker(true)}
              aria-label={m.avatarChange}
              title={m.avatarChange}
              initial={{ scale: 0.6, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              whileHover={{ rotate: -4, scale: 1.04 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
            >
              {pet ? <span className="me__emoji">{pet.emoji}</span> : initials}
              <span className="me__avatarcam" aria-hidden><Ico d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" /></span>
            </motion.button>
            <div className="me__id">
              <p className="me__hello">{a.hello}, {first}</p>
              <h1>{user.name}</h1>
              {pet && <p className="me__petname">{lang === "es" ? pet.es : pet.en}</p>}
              <ul className="me__chips">
                <li className="me__chip me__chip--sol">{m.member}</li>
                {user.kind && <li className="me__chip">{user.kind === "residente" ? a.resident : a.tourist}</li>}
                {user.country && <li className="me__chip">{user.country}</li>}
                <li className="me__chip">{a.since} {since}</li>
                {user.passkeys.length > 0 && <li className="me__chip me__chip--safe"><Ico d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" /> {m.secTitle}</li>}
              </ul>
            </div>
          </div>
          <div className="me__coverbtns">
            {canInstall && (
              <button type="button" className="me__glass" onClick={install}>
                <Ico d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" /> {a.install}
              </button>
            )}
            <button type="button" className="me__glass" onClick={editProfile}>
              <Ico d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z" /> {m.edit}
            </button>
            <form action={logoutUser}>
              <button className="me__glass me__glass--out"><Ico d="M15 12H3m0 0 4-4m-4 4 4 4M13 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /> {a.logout}</button>
            </form>
          </div>
        </header>
      </Reveal>

      {/* Resumen */}
      <div className="me__stats">
        {[
          { n: saved.length, l: m.savedAll, c: "bosque" },
          { n: nEv, l: m.events, c: "achiote" },
          { n: saved.length - nEv, l: m.stories, c: "sol" },
        ].map((s, i) => (
          <Reveal key={s.l} delay={0.05 * i} className={`me__stat me__stat--${s.c}`}>
            <b>{s.n}</b>
            <span>{s.l}</span>
          </Reveal>
        ))}
        <Reveal delay={0.15} className="me__stat me__stat--key">
          <Ico d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z" />
          <span>{user.noMembers ? t.news.lockTitle : m.memberNote}</span>
        </Reveal>
      </div>

      {/* Invitación a ingresar con huella (desaparece cuando ya la activó) */}
      {user.passkeys.length === 0 && (
        <Reveal delay={0.1}>
          <div className="me__promo">
            <span className="me__promoicon"><Fingerprint /></span>
            <div>
              <b>{a.fpPromoTitle}</b>
              <p>{a.fpPromoText}</p>
            </div>
            <button type="button" className="me__btn" onClick={goSecurity}>{a.fpPromoCta}</button>
          </div>
        </Reveal>
      )}

      {/* Pestañas */}
      <div className="me__tabs" role="tablist">
        {(["agenda", "ajustes"] as const).map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>
            {tab === k && <motion.span layoutId="me-tab" className="me__pill" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span>{k === "agenda" ? `${m.tabAgenda} · ${saved.length}` : m.tabSettings}</span>
          </button>
        ))}
      </div>

      {/* Sin animación de salida: el contenido nuevo entra al instante y nunca queda la pantalla en blanco. */}
      <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }}>
        {tab === "agenda" ? <Agenda saved={saved} /> : <Settings user={user} onPickAvatar={() => setPicker(true)} />}
      </motion.div>

      <AvatarPicker open={picker} current={user.avatar} onClose={() => setPicker(false)} />
    </section>
  );
}

/* ---------- Agenda ---------- */
function Agenda({ saved }: { saved: Saved[] }) {
  const { t, lang } = useLang();
  const m = t.account.me;
  const [filter, setFilter] = useState<"all" | "eventos" | "noticias">("all");
  const [gone, setGone] = useState<string[]>([]);
  const [, start] = useTransition();
  const router = useRouter();
  const list = useMemo(() => saved.filter((s) => (filter === "all" || s.kind === filter) && !gone.includes(s.item.id)), [saved, filter, gone]);

  if (!saved.length)
    return (
      <div className="me__empty">
        <span className="me__emptyicon"><Heart filled={false} /></span>
        <h3>{m.emptyTitle}</h3>
        <p>{m.emptyText}</p>
        <div className="me__emptybtns">
          <Link href="/eventos" className="me__btn">{t.account.explore}</Link>
          <Link href="/noticias" className="me__btn me__btn--soft">{m.seeNews}</Link>
        </div>
      </div>
    );

  return (
    <>
      <div className="me__filters">
        {(["all", "eventos", "noticias"] as const).map((f) => (
          <button key={f} type="button" className={filter === f ? "is-on" : ""} onClick={() => setFilter(f)}>
            {f === "all" ? m.all : f === "eventos" ? m.events : m.stories}
          </button>
        ))}
      </div>
      <ul className="me__grid">
        <AnimatePresence>
          {list.map(({ kind, item }) => (
            <motion.li key={item.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35, ease }} className="me__card">
              <Link href={`/${kind}/${item.slug}`} className="me__cardlink">
                <span className="me__cardimg">
                  <Image src={imageSrc(item.image)} unoptimized={isRemote(item.image)} alt="" fill sizes="(max-width: 700px) 100vw, 360px" style={{ objectFit: "cover" }} />
                  <span className={`me__kind me__kind--${kind}`}>{kind === "eventos" ? m.events : m.stories}</span>
                </span>
                <span className="me__cardbody">
                  <small>{item.when ? String(item.when) : item.date ? new Date(String(item.date) + "T12:00:00").toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { day: "numeric", month: "long", year: "numeric" }) : ""}</small>
                  <b>{tr(item, "title", lang)}</b>
                  <span className="me__open">{kind === "eventos" ? t.pages.ev.see : t.news.read} ↗</span>
                </span>
              </Link>
              <button
                type="button"
                className="me__unsave"
                aria-label={m.remove}
                title={m.remove}
                onClick={() => {
                  setGone((g) => [...g, item.id]);
                  start(async () => {
                    await toggleSaved(`${kind}:${item.slug}`);
                    router.refresh();
                  });
                }}
              >
                <Heart filled />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}

/* ---------- Ajustes ---------- */
function Settings({ user, onPickAvatar }: { user: Me; onPickAvatar: () => void }) {
  const { t, lang, setLang } = useLang();
  const a = t.account;
  const m = a.me;
  const [pState, pAction, pPending] = useActionState<SettingsState, FormData>(updateProfile, {});
  const [eState, eAction, ePending] = useActionState<SettingsState, FormData>(changeEmail, {});
  const [wState, wAction, wPending] = useActionState<SettingsState, FormData>(changePassword, {});
  const [dState, dAction, dPending] = useActionState<SettingsState, FormData>(deleteMyAccount, {});
  const [kind, setKind] = useState(user.kind === "residente" ? "residente" : "turista");
  const [pref, setPref] = useState<"es" | "en">(user.lang ?? lang);
  const [danger, setDanger] = useState(false);

  // Al guardar el perfil, la web cambia al idioma elegido.
  useEffect(() => {
    if (pState.ok && pref !== lang) setLang(pref);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pState.at]);

  return (
    <div className="me__settings">
      <Card id="me-profile" icon="M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" title={m.profile} text={m.profileText} wide>
        <form action={pAction} className="me__form">
          <input type="hidden" name="ui" value={lang} />
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="lang" value={pref} />
          <div className="me__fld me__fld--2">
            <span>{m.avatarLabel}</span>
            <button type="button" className="me__petrow" onClick={onPickAvatar}>
              <span className="me__petmini" style={avatarOf(user.avatar) ? { background: avatarOf(user.avatar)!.bg } : undefined}>
                {avatarOf(user.avatar)?.emoji ?? user.name.trim()[0]?.toUpperCase()}
              </span>
              <b>{avatarOf(user.avatar) ? (lang === "es" ? avatarOf(user.avatar)!.es : avatarOf(user.avatar)!.en) : m.avatarNone}</b>
              <span className="me__petcta">{m.avatarChange} →</span>
            </button>
          </div>
          <label className="me__fld me__fld--2"><span>{a.name}</span><input name="name" defaultValue={user.name} required maxLength={60} autoComplete="name" /></label>
          <label className="me__fld"><span>{a.country}</span><input name="country" defaultValue={user.country ?? ""} maxLength={60} autoComplete="country-name" /></label>
          <div className="me__fld">
            <span>{a.kind}</span>
            <Seg value={kind} onChange={setKind} options={[["turista", a.tourist], ["residente", a.resident]]} />
          </div>
          <div className="me__fld me__fld--2">
            <span>{m.lang}</span>
            <Seg value={pref} onChange={(v) => setPref(v as "es" | "en")} options={[["es", "Español"], ["en", "English"]]} />
          </div>
          <Foot state={pState} pending={pPending} label={m.saveProfile} ok={m.saved} />
        </form>
      </Card>

      <Card icon="M4 6h16v12H4zM4 7l8 6 8-6" title={m.emailTitle} text={m.emailText}>
        <form action={eAction} className="me__form me__form--1">
          <input type="hidden" name="ui" value={lang} />
          <p className="me__current">{user.email}</p>
          <label className="me__fld"><span>{m.newEmail}</span><input key={eState.at ?? 0} name="email" type="email" required autoComplete="email" defaultValue={eState.error ? eState.email : ""} /></label>
          <label className="me__fld"><span>{m.current}</span><input name="password" type="password" required autoComplete="current-password" /></label>
          <Foot state={eState} pending={ePending} label={m.saveEmail} ok={m.saved} />
        </form>
      </Card>

      <Card icon="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z" title={m.passTitle} text={m.passText}>
        <form action={wAction} className="me__form me__form--1" key={wState.ok ? wState.at : "p"}>
          <input type="hidden" name="ui" value={lang} />
          <label className="me__fld"><span>{m.current}</span><input name="password" type="password" required autoComplete="current-password" /></label>
          <label className="me__fld"><span>{m.newPass}</span><input name="next_password" type="password" required minLength={8} autoComplete="new-password" /></label>
          <label className="me__fld"><span>{m.confirmPass}</span><input name="confirm_password" type="password" required minLength={8} autoComplete="new-password" /></label>
          <Foot state={wState} pending={wPending} label={m.savePass} ok={m.saved} />
        </form>
      </Card>

      <Security user={user} />

      <Card icon="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" title={m.dangerTitle} text={m.dangerText} tone="danger" wide>
        <AnimatePresence mode="popLayout" initial={false}>
          {!danger ? (
            <motion.div key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <button type="button" className="me__btn me__btn--danger-soft" onClick={() => setDanger(true)}>{m.dangerCta}</button>
            </motion.div>
          ) : (
            <motion.form key="b" action={dAction} className="me__dform" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <input type="hidden" name="ui" value={lang} />
              <label className="me__fld"><span>{m.dangerConfirm}</span><input name="password" type="password" required autoComplete="current-password" autoFocus /></label>
              <div className="me__dbtns">
                <button type="button" className="me__btn me__btn--soft" onClick={() => setDanger(false)}>{m.cancel}</button>
                <button className="me__btn me__btn--danger" disabled={dPending}>{dPending ? "…" : m.dangerGo}</button>
              </div>
              {dState.error && <p className="me__err">{dState.error}</p>}
            </motion.form>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
}

/* ---------- Verificación en 2 pasos (huella) ---------- */
function Security({ user }: { user: Me }) {
  const { t, lang } = useLang();
  const m = t.account.me;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: boolean; text: string } | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [rState, rAction, rPending] = useActionState<SettingsState, FormData>(passkeyRemove, {});
  const on = user.passkeys.length > 0;
  const fmt = (d: string) => new Date(d).toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { day: "numeric", month: "short", year: "numeric" });

  useEffect(() => {
    if (rState.ok) setRemoving(null);
  }, [rState.at, rState.ok]);

  const add = async () => {
    setMsg(null);
    if (!browserSupportsWebAuthn()) return setMsg({ text: m.secUnsupported });
    setBusy(true);
    try {
      const optionsJSON = await passkeyAddOptions();
      if (!optionsJSON) throw new Error("x");
      const res = await startRegistration({ optionsJSON });
      const r = await passkeyAddVerify(res);
      if (!r.ok) throw new Error("x");
      setMsg({ ok: true, text: m.secDone });
      router.refresh();
    } catch (e) {
      const name = (e as Error)?.name;
      setMsg({ text: name === "NotAllowedError" || name === "AbortError" ? m.secCancelled : m.secError });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card id="me-security" icon="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" title={m.secTitle} text={m.secText} wide tone={on ? "safe" : undefined}>
      <div className="me__sec">
        <span className={`me__state ${on ? "is-on" : ""}`}>{on ? m.secOn : m.secOff}</span>
        {user.passkeys.length > 0 && (
          <ul className="me__keys">
            {user.passkeys.map((p) => (
              <li key={p.id} className="me__key">
                <span className="me__keyicon"><Fingerprint /></span>
                <span className="me__keymain">
                  <b>{p.device}</b>
                  <small>{m.secAdded} {fmt(p.createdAt)}{p.lastUsed ? ` · ${m.secUsed} ${fmt(p.lastUsed)}` : ""}</small>
                </span>
                {removing === p.id ? null : (
                  <button type="button" className="me__keyrm" onClick={() => setRemoving(p.id)}>{m.secRemove}</button>
                )}
                <AnimatePresence>
                  {removing === p.id && (
                    <motion.form action={rAction} className="me__keyform" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                      <input type="hidden" name="ui" value={lang} />
                      <input type="hidden" name="id" value={p.id} />
                      <label className="me__fld"><span>{m.secRemoveConfirm}</span><input name="password" type="password" required autoComplete="current-password" autoFocus /></label>
                      <div className="me__dbtns">
                        <button type="button" className="me__btn me__btn--soft" onClick={() => setRemoving(null)}>{m.cancel}</button>
                        <button className="me__btn me__btn--danger" disabled={rPending}>{rPending ? "…" : m.secRemove}</button>
                      </div>
                      {rState.error && <p className="me__err">{rState.error}</p>}
                    </motion.form>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
        )}
        <div className="me__secfoot">
          <button type="button" className={`me__btn ${on ? "me__btn--soft" : ""}`} onClick={add} disabled={busy}>
            <Fingerprint /> {busy ? "…" : on ? m.secAddMore : m.secAdd}
          </button>
          <AnimatePresence>
            {msg && (
              <motion.p className={msg.ok ? "me__ok" : "me__err me__err--inline"} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                {msg.ok && <Ico d="m5 12 5 5 9-10" />} {msg.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        {on && <p className="me__hint">{m.secLost}</p>}
      </div>
    </Card>
  );
}

export const Fingerprint = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
    <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
    <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
    <path d="M2 12a10 10 0 0 1 18-6" />
    <path d="M2 16h.01" />
    <path d="M21.8 16c.2-2 .131-5.354 0-6" />
    <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
    <path d="M8.65 22c.21-.66.45-1.32.57-2" />
    <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
  </svg>
);

/* ---------- Elegir animalito ---------- */
function AvatarPicker({ open, current, onClose }: { open: boolean; current?: string; onClose: () => void }) {
  const { t, lang } = useLang();
  const m = t.account.me;
  const router = useRouter();
  const [sel, setSel] = useState(current);
  const [pending, start] = useTransition();
  useEffect(() => setSel(current), [current, open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  const pick = (key: string) => {
    setSel(key);
    start(async () => {
      await setAvatar(key);
      router.refresh();
      setTimeout(onClose, 350);
    });
  };
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="pet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
          <motion.div
            className="pet__box"
            role="dialog"
            aria-modal="true"
            aria-label={m.avatarTitle}
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 40, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
          >
            <div className="pet__head">
              <div>
                <h3>{m.avatarTitle}</h3>
                <p>{m.avatarText}</p>
              </div>
              <button type="button" className="pet__x" onClick={onClose} aria-label={m.close}><Ico d="M18 6 6 18M6 6l12 12" /></button>
            </div>
            <ul className="pet__grid">
              {AVATARS.map((p, i) => (
                <motion.li key={p.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.03 * i, duration: 0.35, ease }}>
                  <button type="button" className={`pet__opt ${sel === p.key ? "is-on" : ""}`} onClick={() => pick(p.key)} disabled={pending} aria-pressed={sel === p.key}>
                    <span className="pet__face" style={{ background: p.bg }}>{p.emoji}</span>
                    <span className="pet__name">{lang === "es" ? p.es : p.en}</span>
                    {sel === p.key && <span className="pet__check"><Ico d="m5 12 5 5 9-10" /></span>}
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Card({ id, icon, title, text, children, wide, tone }: { id?: string; icon: string; title: string; text: string; children: React.ReactNode; wide?: boolean; tone?: "danger" | "safe" }) {
  return (
    <Reveal id={id} className={`me__set ${wide ? "me__set--wide" : ""} ${tone ? `me__set--${tone}` : ""}`}>
      <div className="me__sethead">
        <span className="me__seticon"><Ico d={icon} /></span>
        <div>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      </div>
      {children}
    </Reveal>
  );
}

function Seg({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <div className="me__seg">
      {options.map(([v, l]) => (
        <button key={v} type="button" className={value === v ? "is-on" : ""} aria-pressed={value === v} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Foot({ state, pending, label, ok }: { state: SettingsState; pending: boolean; label: string; ok: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!state.ok) return;
    setShow(true);
    const id = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(id);
  }, [state.at, state.ok]);
  return (
    <div className="me__foot">
      {state.error && <p className="me__err">{state.error}</p>}
      <AnimatePresence>
        {show && (
          <motion.p className="me__ok" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <Ico d="m5 12 5 5 9-10" /> {ok}
          </motion.p>
        )}
      </AnimatePresence>
      <button className="me__btn" disabled={pending}>{pending ? "…" : label}</button>
    </div>
  );
}

const Ico = ({ d }: { d: string }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
