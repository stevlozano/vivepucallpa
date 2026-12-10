"use client";

import { VerifiedBox, VerifiedTag } from "./Verified";
import { useActionState, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "motion/react";
import { useLang } from "./Providers";
import Reveal, { SplitTitle, ease } from "./Reveal";
import Btn from "./Btn";
import { SaveButton } from "./Account";
import { photo } from "@/lib/photos";
import { MONTHS, businessCategories, imageSrc, isRemote, tr, type Item } from "@/lib/schema";
import type { Dict } from "@/lib/content";
import { registerBusiness, type RegisterState } from "@/app/actions";

type PageKey = "explorar" | "gastronomia" | "vivir" | "cultura" | "eventos" | "marcas" | "empresas";

/* ---------- Encabezado de cada página: foto que se aleja al bajar ---------- */
export function PageHero({ page, img, title, lead, kicker, children }: { page?: PageKey; img?: string | null; title?: string; lead?: string; kicker?: string; children?: React.ReactNode }) {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const copy = page ? t.pages[page] : null;
  const src = img === null ? null : (img ?? (copy ? photo(copy.img).src : "/fotos/mirador-puerto-callao.webp"));
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  const scale = useTransform(p, [0, 1], [1.05, 1.2]);
  const y = useTransform(p, [0, 1], [0, -80]);
  const radius = useTransform(p, [0, 1], [0, 48]);
  const heading = title ?? copy?.title ?? "";
  return (
    <section className="phero" ref={ref}>
      <motion.div className="phero__frame" style={{ borderBottomLeftRadius: radius, borderBottomRightRadius: radius }}>
        <motion.div className={src ? "phero__img" : "phero__img phero__img--none"} style={{ scale }}>
          {src && <Image src={src} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />}
        </motion.div>
        <div className="phero__shade" />
        <motion.div className="container phero__in" style={{ y }}>
          <motion.p className="hero__kicker" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease, delay: 0.35 }}>
            {kicker ?? copy?.kicker}
          </motion.p>
          <h1 className="phero__title" key={heading}>
            {heading.split(" ").map((w, i) => (
              <span key={i} className="word-mask">
                <motion.span className="word" initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1, ease, delay: 0.4 + i * 0.05 }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="phero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.7 }}>
            {lead ?? copy?.lead}
          </motion.p>
          {children && (
            <motion.div className="phero__actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }}>
              {children}
            </motion.div>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ---------- Grilla de lugares / platos / cultura ---------- */
export function PlaceGrid({ items, title, kicker }: { items: Item[]; title?: string; kicker?: string }) {
  const { t, lang } = useLang();
  if (!items.length) return <p className="empty container">{t.pages.empty}</p>;
  return (
    <section className="section container">
      {title && (
        <div className="section__head">
          {kicker && <Reveal><p className="kicker">{kicker}</p></Reveal>}
          <SplitTitle className="h2" text={title} key={title} />
        </div>
      )}
      <div className="pgrid">
        {items.map((it, i) => (
          <Reveal key={it.id} delay={(i % 3) * 0.08} className={i === 0 && items.length % 3 === 2 ? "pgrid__cell pgrid__cell--wide" : "pgrid__cell"}>
            <motion.div whileHover="hover" initial="rest" animate="rest" className="pcard-wrap">
              <Link href={`/lugar/${it.slug}`} className="pcard">
                <motion.div className="pcard__img" variants={{ rest: { scale: 1.02 }, hover: { scale: 1.1 } }} transition={{ duration: 1.1, ease }}>
                  <Image src={imageSrc(it.image)} unoptimized={isRemote(it.image)} alt={it.name as string} fill sizes="(max-width: 860px) 100vw, 40vw" style={{ objectFit: "cover" }} />
                </motion.div>
                <div className="pcard__shade" />
                {it.location && <span className="pcard__n">{it.location as string}</span>}
                <div className="pcard__body">
                  <span className="pcard__v"><VerifiedTag item={it} tone="dark" /></span>
                  <h3>{it.name as string}</h3>
                  <motion.p className="clamp2" variants={{ rest: { opacity: 0.8, y: 0 }, hover: { opacity: 1, y: -4 } }} transition={{ duration: 0.6, ease }}>
                    {tr(it, "summary", lang)}
                  </motion.p>
                </div>
                <motion.span className="pcard__go" variants={{ rest: { rotate: 0 }, hover: { rotate: -45 } }} transition={{ duration: 0.5, ease }}>→</motion.span>
              </Link>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Detalle de un lugar ---------- */
export function PlaceDetail({ item, related, backHref, backLabel }: { item: Item; related: Item[]; backHref: string; backLabel: string }) {
  const { t, lang } = useLang();
  const tip = tr(item, "tip", lang);
  return (
    <>
      <PageHero img={imageSrc(item.image)} kicker={backLabel} title={item.name as string} lead={item.location as string | undefined}>
        <Btn href={backHref} variant="glass">{`← ${t.pages.back}`}</Btn>
      </PageHero>
      <section className="section container detail">
        <div className="detail__main">
          <Reveal><p className="detail__text">{tr(item, "summary", lang)}</p></Reveal>
          {tr(item, "body", lang) &&
            tr(item, "body", lang)
              .split(/\n\s*\n/)
              .map((p) => p.trim())
              .filter(Boolean)
              .map((p, i) => (
                <Reveal key={i} delay={0.05 * i}><p className="detail__para">{p}</p></Reveal>
              ))}
        </div>
        <aside className="detail__side">
          <Reveal><VerifiedBox item={item} /></Reveal>
          {item.location && (
            <Reveal className="info"><span>{t.pages.location}</span><b>{item.location as string}</b></Reveal>
          )}
          {tip && (
            <Reveal className="info info--tip" delay={0.1}><span>{t.pages.tip}</span><b>{tip}</b></Reveal>
          )}
        </aside>
      </section>
      <Recipe item={item} />
      <PhotoStrip item={item} />
      {related.length > 0 && <PlaceGrid items={related} title={t.pages.related} />}
    </>
  );
}

const lines = (s: string) => s.split("\n").map((l) => l.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim()).filter(Boolean);

/** Receta del plato: ingredientes y pasos, si la ficha los tiene. */
function Recipe({ item }: { item: Item }) {
  const { t, lang } = useLang();
  const r = t.pages.recipe;
  const ing = lines(tr(item, "ingredients", lang));
  const steps = lines(tr(item, "steps", lang));
  if (!ing.length && !steps.length) return null;
  return (
    <section className="section container recipe">
      <div className="recipe__head">
        <Reveal><p className="kicker">{r.kicker}</p></Reveal>
        <SplitTitle className="h2" text={r.title} />
        {(item.recipe_time || item.recipe_serves) && (
          <Reveal className="recipe__facts">
            {item.recipe_time && <span><small>{r.time}</small>{String(item.recipe_time)}</span>}
            {item.recipe_serves && <span><small>{r.serves}</small>{String(item.recipe_serves)}</span>}
          </Reveal>
        )}
      </div>
      <div className="recipe__grid">
        {ing.length > 0 && (
          <Reveal className="recipe__ing">
            <h3>{r.ingredients}</h3>
            <ul>{ing.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </Reveal>
        )}
        {steps.length > 0 && (
          <div className="recipe__steps">
            <h3>{r.steps}</h3>
            <ol>
              {steps.map((x, i) => (
                <Reveal as="li" key={i} delay={i * 0.04}><span className="recipe__n">{i + 1}</span><p>{x}</p></Reveal>
              ))}
            </ol>
            <p className="recipe__note">{r.note}</p>
          </div>
        )}
      </div>
    </section>
  );
}

/** Foto principal y fotos extra con su autor y licencia. */
function PhotoStrip({ item }: { item: Item }) {
  const { t } = useLang();
  const extra = lines(String(item.photos ?? "")).map((l) => {
    const [src, ...cap] = l.split("|");
    return { src: src.trim(), cap: cap.join("|").trim() };
  });
  const all = [...(item.image && item.image_credit ? [{ src: String(item.image), cap: String(item.image_credit) }] : []), ...extra].filter((p) => p.src);
  if (!all.length) return null;
  return (
    <section className="section container evgallery-wrap">
      <Reveal><p className="kicker">{t.pages.recipe.photos}</p></Reveal>
      <div className={`evgallery evgallery--${Math.min(all.length, 4)}`}>
        {all.map((p, i) => (
          <Reveal key={p.src + i} delay={i * 0.06} className="evgallery__item">
            <figure>
              <Image src={imageSrc(p.src)} unoptimized={isRemote(p.src)} alt={p.cap.split(" · ")[0] || String(item.name)} fill sizes="(max-width: 860px) 100vw, 50vw" style={{ objectFit: "cover" }} />
              {p.cap && <figcaption>{p.cap}</figcaption>}
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Directorio de marcas registradas ---------- */
export function BrandsDirectory({ items, fixedCategory, initialQuery }: { items: Item[]; fixedCategory?: string[]; initialQuery?: string }) {
  const { t, lang } = useLang();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState(initialQuery ?? "");
  const cats = businessCategories.filter((c) => items.some((i) => i.category === c.value));
  const shown = useMemo(
    () =>
      items.filter(
        (i) => (cat === "all" || i.category === cat) && (!q || (i.name as string).toLowerCase().includes(q.toLowerCase()))
      ),
    [items, cat, q]
  );
  return (
    <section className="section container">
      {!fixedCategory && (
        <div className="dir-tools">
          <div className="filters" role="group">
            {[{ value: "all", label: t.pages.all }, ...cats].map((c) => (
              <button key={c.value} onClick={() => setCat(c.value)} aria-pressed={cat === c.value} className="filter">
                {cat === c.value && <motion.span layoutId="dir-pill" className="filter__pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span>{c.label}</span>
              </button>
            ))}
          </div>
          <label className="dir-search">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.pages.search} aria-label={t.pages.search} />
          </label>
        </div>
      )}
      {shown.length === 0 ? (
        <p className="empty">{t.pages.empty}</p>
      ) : (
        <motion.div className="biz-grid" layout>
          <AnimatePresence mode="popLayout">
            {shown.map((b) => (
              <motion.div key={b.id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.5, ease }}>
                <BrandCard b={b} lang={lang} t={t} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

export function BrandCard({ b, lang, t }: { b: Item; lang: "es" | "en"; t: Dict }) {
  const cat = businessCategories.find((c) => c.value === b.category)?.label ?? "";
  return (
    <motion.article className="biz" whileHover={{ y: -8 }} transition={{ duration: 0.5, ease }}>
      <Link href={`/marcas/${b.slug}`} className="biz__link">
        <div className="biz__photo">
          {b.image ? (
            <Image src={imageSrc(b.image)} unoptimized={isRemote(b.image)} alt={b.name as string} fill sizes="(max-width: 860px) 100vw, 33vw" style={{ objectFit: "cover" }} />
          ) : (
            <NoPhoto name={String(b.name)} label={t.directory.noPhoto} />
          )}
          {b.plan === "premium" && <span className="biz__plan">Premium</span>}
        </div>
        <div className="biz__body">
          <h3>{b.name as string}</h3>
          <p className="biz__cat">{cat}</p>
          <p className="biz__sum clamp2">{tr(b, "summary", lang)}</p>
          <div className="biz__meta">
            {b.hours && <span className="tag tag--green">● {b.hours as string}</span>}
            {b.english && <span className="tag">EN · {t.directory.english}</span>}
            {b.verified && !b.source && <span className="tag tag--sol">✓ {t.pages.verified}</span>}
            <VerifiedTag item={b} />
          </div>
          <span className="biz__more">{t.directory.see} <span aria-hidden>↗</span></span>
        </div>
      </Link>
    </motion.article>
  );
}

/** Negocio sin fotos propias todavía: un panel con su nombre, nunca una foto que no es del local. */
function NoPhoto({ name, label }: { name: string; label: string }) {
  const words = name.replace(/[·|].*$/, "").trim().split(/\s+/);
  const mono = (words[0]?.[0] ?? "") + (words[1]?.[0] ?? "");
  return (
    <div className="nophoto" aria-label={label}>
      <span className="nophoto__mono">{mono.toUpperCase()}</span>
      <span className="nophoto__label">{label}</span>
    </div>
  );
}

/* ---------- Ficha de una marca (su mini página web) ---------- */
export function BrandDetail({ b, related }: { b: Item; related: Item[] }) {
  const { t, lang } = useLang();
  const d = t.directory;
  const cat = businessCategories.find((c) => c.value === b.category)?.label ?? "";
  const wa = String(b.whatsapp || "").replace(/\D/g, "");
  const body = tr(b, "body", lang).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const highs = lines(tr(b, "highlights", lang));
  const maps =
    b.lat && b.lng
      ? `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`
      : b.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name}, ${b.address}, Pucallpa`)}`
        : "";
  return (
    <>
      <PageHero img={b.image ? imageSrc(b.image) : null} kicker={cat} title={b.name as string} lead={tr(b, "summary", lang)}>
        {wa && <Btn href={`https://wa.me/${wa}`} variant="achiote" arrow>{t.pages.contact}</Btn>}
        {maps && <Btn href={maps} external variant={wa ? "glass" : "achiote"} arrow={!wa}>{d.directions}</Btn>}
        {b.website && <Btn href={b.website as string} external variant="glass">{t.pages.website}</Btn>}
      </PageHero>
      <section className="section container">
        <Link href="/marcas" className="back">← {t.pages.back}</Link>
        <div className="detail">
          <div className="detail__main">
            <Reveal><p className="detail__text">{tr(b, "summary", lang)}</p></Reveal>
            {body.map((p, i) => (
              <Reveal key={i} delay={0.05 * i}><p className="detail__para">{p}</p></Reveal>
            ))}
            {highs.length > 0 && (
              <Reveal className="bhigh">
                <h3>{d.highlights}</h3>
                <ul>{highs.map((h, i) => <li key={i}>{h}</li>)}</ul>
              </Reveal>
            )}
          </div>
          <aside className="detail__side">
            {b.address && <Reveal className="info"><span>{t.pages.address}</span><b>{b.address as string}</b>{maps && <a className="info__link" href={maps} target="_blank" rel="noreferrer">{d.directions} ↗</a>}</Reveal>}
            {b.hours && <Reveal className="info" delay={0.05}><span>{t.pages.hours}</span><b>{b.hours as string}</b></Reveal>}
            {b.english && <Reveal className="info" delay={0.1}><span>Idiomas</span><b>Español · English</b></Reveal>}
            {!b.image && (
              <Reveal className="info bphotos" delay={0.1}>
                <span>{d.photosTitle}</span>
                <p>{d.photosText}</p>
                {b.photos_link && <a className="info__link" href={String(b.photos_link)} target="_blank" rel="noreferrer">{d.photosLink} ↗</a>}
              </Reveal>
            )}
            <Reveal delay={0.12}><VerifiedBox item={b} /></Reveal>
            {b.verified && !b.source && <Reveal className="info info--tip" delay={0.15}><span>{t.pages.verified}</span><b>✓ Vive Pucallpa</b></Reveal>}
            {b.listed && (
              <Reveal className="info bclaim" delay={0.18}>
                <span>{d.listedTitle}</span>
                <p>{d.listedText}</p>
                <Link href="/empresas" className="bclaim__btn">{d.claim} →</Link>
              </Reveal>
            )}
          </aside>
        </div>
      </section>
      <PhotoStrip item={b} />
      {related.length > 0 && (
        <section className="section container" style={{ paddingTop: 0 }}>
          <Reveal><h2 className="h3" style={{ marginBottom: 28 }}>{t.pages.related}</h2></Reveal>
          <div className="biz-grid">
            {related.map((r) => <BrandCard key={r.id} b={r} lang={lang} t={t} />)}
          </div>
        </section>
      )}
    </>
  );
}

/* ---------- Lista de eventos ---------- */
export function EventsList({ items }: { items: Item[] }) {
  const { t, lang } = useLang();
  if (!items.length) return <p className="empty container">{t.pages.empty}</p>;
  return (
    <section className="section container">
      <ul className="evlist">
        {items.map((e, i) => {
          const d = evDate(e, lang);
          const title = tr(e, "title", lang);
          return (
            <Reveal as="li" key={e.id} delay={i * 0.06} y={24}>
              <Link href={`/eventos/${e.slug}`} className="evcard">
                <div className="evcard__img">
                  <Image src={imageSrc(e.image)} unoptimized={isRemote(e.image)} alt="" fill sizes="(max-width: 860px) 100vw, 360px" style={{ objectFit: "cover" }} />
                </div>
                <div className="evcard__date">
                  <b>{d.big}</b>
                  <span>{d.small}</span>
                </div>
                <div className="evcard__main">
                  <span className="evcard__tags">
                    {e.tag && <span className="evcard__tag">{e.tag as string}</span>}
                    <VerifiedTag item={e} />
                  </span>
                  <h3>{title}</h3>
                  <p className="evcard__meta">{[e.when, e.place].filter(Boolean).join(" · ")}</p>
                  {tr(e, "summary", lang) && <p className="evcard__sum">{tr(e, "summary", lang)}</p>}
                </div>
                <span className="evcard__go" aria-hidden>
                  <span>{t.pages.ev.see}</span> ↗
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}

/** Día y mes grandes si hay fecha; si no, el mes del texto «Cuándo» (p. ej. «Febrero»). */
function evDate(e: Item, lang: string) {
  if (e.date) {
    const dt = new Date(e.date + "T12:00:00");
    return { big: String(dt.getDate()), small: dt.toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { month: "short" }).replace(".", "").toUpperCase() };
  }
  const first = String(e.when || "").split(/[·,]/)[0].trim();
  const month = MONTHS.findIndex((m) => first.toLowerCase().startsWith(m));
  if (month >= 0) {
    const dt = new Date(2027, month, 1);
    return { big: dt.toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { month: "short" }).replace(".", "").toUpperCase(), small: "" };
  }
  return { big: "↻", small: first.toUpperCase() };
}

const paras = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export function EventDetail({ e, related, logged = false, saved = false }: { e: Item; related: Item[]; logged?: boolean; saved?: boolean }) {
  const { t, lang } = useLang();
  const ev = t.pages.ev;
  const title = tr(e, "title", lang);
  const body = tr(e, "body", lang) || tr(e, "summary", lang);
  const tip = tr(e, "tip", lang);
  const d = evDate(e, lang);
  const gallery = String(e.gallery ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const longDate = e.date ? new Date(e.date + "T12:00:00").toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const cal = e.date
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${String(e.date).replaceAll("-", "")}/${String(e.date).replaceAll("-", "")}&location=${encodeURIComponent(String(e.place ?? "Pucallpa"))}`
    : "";
  const credit = (src: string) => {
    const m = src.match(/^\/fotos\/(.+)\.webp$/);
    if (!m) return null;
    try { const p = photo(m[1]); return p.author ? `${p.alt} · ${p.author} · ${p.license}` : p.alt; } catch { return null; }
  };
  return (
    <main>
      <PageHero img={imageSrc(e.image)} kicker={[e.tag, d.big + (d.small ? " " + d.small : "")].filter(Boolean).join(" · ")} title={title} lead={tr(e, "summary", lang)}>
        {e.lat && e.lng && <Btn href={`https://www.google.com/maps/dir/?api=1&destination=${e.lat},${e.lng}`} external variant="achiote" arrow>{ev.directions}</Btn>}
        {cal && <Btn href={cal} external variant="glass">{ev.calendar}</Btn>}
      </PageHero>

      <section className="section container">
        <Link href="/eventos" className="back">← {ev.all}</Link>
        <div className="detail evdetail">
          <div className="evdetail__body">
            {paras(body).map((p, i) => (
              <Reveal key={i} delay={i * 0.05}><p className={i === 0 ? "evdetail__lead" : ""}>{p}</p></Reveal>
            ))}
          </div>
          <aside className="detail__side">
            <SaveButton refId={`eventos:${e.slug}`} logged={logged} saved={saved} next={`/eventos/${e.slug}`} />
            <div className="info"><span>{ev.when}</span><b>{longDate || String(e.when ?? "")}</b>{longDate && e.when && <small>{String(e.when)}</small>}</div>
            {e.place && <div className="info"><span>{ev.where}</span><b>{String(e.place)}</b></div>}
            {tip && <div className="info info--tip"><span>{ev.tip}</span><b>{tip}</b></div>}
            <VerifiedBox item={e} />
          </aside>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="section container evgallery-wrap">
          <SectionHead kicker={ev.gallery} title={title} />
          <div className={`evgallery evgallery--${Math.min(gallery.length, 4)}`}>
            {gallery.map((src, i) => (
              <Reveal key={src} delay={i * 0.06} className="evgallery__item">
                <figure>
                  <Image src={imageSrc(src)} unoptimized={isRemote(src)} alt={credit(src)?.split(" · ")[0] ?? ""} fill sizes="(max-width: 860px) 100vw, 50vw" style={{ objectFit: "cover" }} />
                  {credit(src) && <figcaption>{credit(src)}</figcaption>}
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <>
          <div className="container"><SectionHead kicker={ev.more} title={t.pages.related} /></div>
          <EventsList items={related} />
        </>
      )}
    </main>
  );
}

function SectionHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="section__head" style={{ marginBottom: 28 }}>
      <Reveal><p className="kicker">{kicker}</p></Reveal>
      <SplitTitle className="h2" text={title} key={title} />
    </div>
  );
}

/* ---------- Formulario: registra tu negocio ---------- */
export function RegisterForm() {
  const { t, lang } = useLang();
  const f = t.pages.form;
  const [state, action, pending] = useActionState<RegisterState, FormData>(registerBusiness, { ok: false });
  return (
    <section className="section container" id="registro">
      <div className="register">
        <div>
          <Reveal><p className="kicker">{t.plans.kicker}</p></Reveal>
          <SplitTitle className="h2" text={f.title} key={f.title} />
          <Reveal delay={0.1}><p className="lead" style={{ marginTop: 18 }}>{f.lead}</p></Reveal>
        </div>
        <Reveal delay={0.1}>
          <AnimatePresence mode="wait">
            {state.ok ? (
              <motion.div key="ok" className="form-ok" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}>
                <span className="form-ok__icon">✓</span>
                <p>{f.ok}</p>
              </motion.div>
            ) : (
              <motion.form key="form" action={action} className="form" exit={{ opacity: 0, y: -10 }}>
                <input type="hidden" name="lang" value={lang} />
                <label className="fld fld--full"><span>{f.name} *</span><input name="name" required maxLength={80} /></label>
                <label className="fld">
                  <span>{f.category} *</span>
                  <select name="category" required defaultValue="">
                    <option value="" disabled>—</option>
                    {businessCategories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </label>
                <label className="fld">
                  <span>{f.plan}</span>
                  <select name="plan" defaultValue="gratuita">
                    {t.plans.items.slice(0, 3).map((p, i) => <option key={p.name} value={["gratuita", "destacada", "premium"][i]}>{p.name}</option>)}
                  </select>
                </label>
                <label className="fld fld--full"><span>{f.summary} *</span><textarea name="summary" required maxLength={600} rows={4} /></label>
                <label className="fld"><span>{f.address}</span><input name="address" maxLength={120} /></label>
                <label className="fld"><span>{f.hours}</span><input name="hours" maxLength={80} /></label>
                <label className="fld fld--full"><span>{f.whatsapp} *</span><input name="whatsapp" required inputMode="tel" pattern="[0-9 +]{8,16}" placeholder="51 9xx xxx xxx" /></label>
                <label className="check fld--full"><input type="checkbox" name="english" /> <span>{f.english}</span></label>
                {/* trampa para bots: los humanos no ven este campo */}
                <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />
                {state.error && <p className="form-err fld--full">{state.error}</p>}
                <div className="fld--full">
                  <Btn type="submit" variant="achiote" size="lg" arrow disabled={pending}>{pending ? f.sending : f.send}</Btn>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </Reveal>
      </div>
    </section>
  );
}
