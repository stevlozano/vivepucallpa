"use client";

import Link from "next/link";
import Image from "next/image";
import { useLang } from "./Providers";
import Reveal from "./Reveal";
import { PageHero } from "./Pages";
import Btn from "./Btn";
import { SaveButton } from "./Account";
import { imageSrc, isRemote, tr, type Item } from "@/lib/schema";

const fmt = (d: string, lang: string, long = false) =>
  new Date(d + "T12:00:00").toLocaleDateString(lang === "es" ? "es-PE" : "en-US", long ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short" });

export function NewsPage({ items }: { items: Item[] }) {
  const { t } = useLang();
  return (
    <>
      <PageHero img="/fotos/puerto-pucallpa.webp" kicker={t.news.kicker} title={t.news.title} lead={t.news.lead} />
      <NewsList items={items} />
    </>
  );
}

export function NewsList({ items }: { items: Item[] }) {
  const { t, lang } = useLang();
  if (!items.length) return <p className="empty container">{t.news.empty}</p>;
  const [first, ...rest] = items;
  return (
    <section className="section container news">
      <Reveal>
        <Link href={`/noticias/${first.slug}`} className="news__lead">
          <div className="news__img"><Image src={imageSrc(first.image)} unoptimized={isRemote(first.image)} alt="" fill sizes="(max-width: 860px) 100vw, 60vw" style={{ objectFit: "cover" }} priority /></div>
          <div className="news__body">
            <Meta e={first} />
            <h2>{tr(first, "title", lang)}</h2>
            <p>{tr(first, "summary", lang)}</p>
            <span className="news__go">{first.access === "miembros" ? <LockIcon /> : null}{t.news.read} ↗</span>
          </div>
        </Link>
      </Reveal>
      <ul className="news__grid">
        {rest.map((e, i) => (
          <Reveal as="li" key={e.id} delay={i * 0.06}>
            <Link href={`/noticias/${e.slug}`} className="news__card">
              <div className="news__img"><Image src={imageSrc(e.image)} unoptimized={isRemote(e.image)} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" style={{ objectFit: "cover" }} /></div>
              <Meta e={e} />
              <h3>{tr(e, "title", lang)}</h3>
              <p>{tr(e, "summary", lang)}</p>
              <span className="news__more">
                {e.access === "miembros" ? <LockIcon /> : null}
                {t.news.read} <span aria-hidden>↗</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="4" y="11" width="16" height="10" rx="2.5" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);

function Meta({ e }: { e: Item }) {
  const { t, lang } = useLang();
  return (
    <p className="news__meta">
      {e.tag && <span>{String(e.tag)}</span>}
      {e.date && <span>{fmt(String(e.date), lang)}</span>}
      {e.access === "miembros" && <span className="news__lock">{t.news.members}</span>}
    </p>
  );
}

const paras = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Nota completa. Si es solo para miembros y no hay sesión, el servidor ya quitó el texto: aquí solo se invita a crear cuenta. */
export function NewsDetail({ e, locked, logged, saved }: { e: Item; locked: boolean; logged: boolean; saved: boolean }) {
  const { t, lang } = useLang();
  const n = t.news;
  const here = `/noticias/${e.slug}`;
  return (
    <main>
      <PageHero img={imageSrc(e.image)} kicker={[e.tag, e.date ? fmt(String(e.date), lang, true) : ""].filter(Boolean).join(" · ")} title={tr(e, "title", lang)} lead={tr(e, "summary", lang)} />
      <section className="section container">
        <Link href="/noticias" className="back">← {n.all}</Link>
        <div className="detail evdetail">
          <article className="evdetail__body">
            {locked ? (
              <div className="gate">
                <p className="gate__badge">{n.members}</p>
                <h3>{n.lockTitle}</h3>
                <p>{logged ? n.lockRestricted : n.lockText}</p>
                {!logged && <div className="gate__btns">
                  <Btn href={`/cuenta?next=${encodeURIComponent(here)}`} variant="achiote" arrow>{n.lockCta}</Btn>
                  <Link href={`/cuenta?tab=login&next=${encodeURIComponent(here)}`} className="gate__login">{n.lockLogin}</Link>
                </div>}
              </div>
            ) : (
              paras(tr(e, "body", lang) || tr(e, "summary", lang)).map((p, i) => (
                <Reveal key={i} delay={i * 0.04}><p className={i === 0 ? "evdetail__lead" : ""}>{p}</p></Reveal>
              ))
            )}
          </article>
          <aside className="detail__side">
            <SaveButton refId={`noticias:${e.slug}`} logged={logged} saved={saved} next={here} />
            {e.source && (
              <div className="info">
                <span>{n.source}</span>
                <b><a href={String(e.source)} target="_blank" rel="noreferrer">{String(e.source_name || new URL(String(e.source)).hostname)} ↗</a></b>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
