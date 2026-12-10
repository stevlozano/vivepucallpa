"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { landmarks, type MapPoint } from "@/lib/mapData";
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import Btn from "./Btn";
import { BrandCard, EventsList } from "./Pages";
import type { Item } from "@/lib/schema";
import { useLang } from "./Providers";
import { photo } from "@/lib/photos";
import Reveal, { SplitTitle, ease } from "./Reveal";

/* ---------- Cinta de palabras ---------- */
export function Marquee() {
  const { t } = useLang();
  const row = [...t.marquee, ...t.marquee];
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee__track">
        {row.map((w, i) => (
          <span key={i}>
            {w} <i>✺</i>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Preguntas del recién llegado ---------- */
export function Questions() {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section container" id="preguntas">
      <div className="split">
        <div className="split__head">
          <Reveal><p className="kicker">{t.questions.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.questions.title} key={t.questions.title} />
          <Reveal delay={0.1}><div style={{ marginTop: 28 }}><Btn href="/vivir" variant="forest" arrow>{t.nav.live}</Btn></div></Reveal>
        </div>
        <ul className="qa">
          {t.questions.items.map((it, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={it.q} delay={i * 0.04} y={20} className={`qa__item ${isOpen ? "is-open" : ""}`}>
                  <button className="qa__q" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                    <span className="qa__n">{String(i + 1).padStart(2, "0")}</span>
                    <span>{it.q}</span>
                    <motion.span className="qa__plus" animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.5, ease }}>+</motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        className="qa__a"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.55, ease }}
                      >
                        <p>{it.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Explora la ciudad (fotos) ---------- */
const cityLinks = ["/explorar", "/gastronomia", "/marcas", "/cultura"];
export function CityExplore() {
  const { t } = useLang();
  return (
    <section className="section container" id="explorar">
      <div className="section__head section__head--row">
        <div>
          <Reveal><p className="kicker">{t.city.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.city.title} key={t.city.title} />
        </div>
        <Reveal delay={0.1}><Btn href="/explorar" variant="forest" arrow>{t.pages.seeAll}</Btn></Reveal>
      </div>
      <div className="cards">
        {t.city.cards.map((c, i) => {
          const ph = photo(c.img);
          return (
            <Reveal key={c.t} delay={i * 0.08} className={`cards__cell cards__cell--${i + 1}`}>
              <motion.div className="pcard-wrap" whileHover="hover" initial="rest" animate="rest"><Link href={cityLinks[i]} className="pcard">
                <motion.div className="pcard__img" variants={{ rest: { scale: 1.02 }, hover: { scale: 1.1 } }} transition={{ duration: 1.1, ease }}>
                  <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 860px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                </motion.div>
                <div className="pcard__shade" />
                <span className="pcard__n">0{i + 1}</span>
                <div className="pcard__body">
                  <h3>{c.t}</h3>
                  <motion.p variants={{ rest: { opacity: 0.8, y: 0 }, hover: { opacity: 1, y: -4 } }} transition={{ duration: 0.6, ease }}>{c.d}</motion.p>
                </div>
                <motion.span className="pcard__go" variants={{ rest: { rotate: 0 }, hover: { rotate: -45 } }} transition={{ duration: 0.5, ease }}>→</motion.span>
              </Link></motion.div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Guía de la primera semana ---------- */
export function Guide() {
  const { t } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const line = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <section className="section section--forest" id="vivir">
      <div className="container split">
        <div className="split__head split__head--sticky">
          <Reveal><p className="kicker kicker--light">{t.guide.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.guide.title} key={t.guide.title} />
          <Reveal delay={0.2}><p className="muted-light">{t.guide.note}</p></Reveal>
        </div>
        <div className="steps" ref={ref}>
          <div className="steps__rail" aria-hidden><motion.div className="steps__fill" style={{ scaleY: line }} /></div>
          <ol>
            {t.guide.steps.map((s, i) => (
              <Reveal as="li" key={s.t} delay={0.05} y={28} className="step">
                <span className="step__dot">{i + 1}</span>
                <div>
                  <span className="step__day">{t.guide.day} {i + 1}</span>
                  <h3>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Mapa real (Leaflet + OpenStreetMap) ---------- */
const CityMap = dynamic(() => import("./CityMap"), { ssr: false, loading: () => <div className="cmap cmap--loading" aria-hidden /> });

export function MapPreview({ points = [] }: { points?: MapPoint[] }) {
  const { t } = useLang();
  const all = useMemo(() => [...points, ...landmarks], [points]);
  return (
    <section className="section container" id="mapa">
      <div className="section__head section__head--row map-head">
        <div>
          <Reveal><p className="kicker">{t.map.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.map.title} key={t.map.title} />
        </div>
        <Reveal delay={0.1}><p className="lead map-head__lead">{t.map.lead}</p></Reveal>
      </div>
      <Reveal delay={0.1} y={40}>
        <CityMap points={all} />
      </Reveal>
    </section>
  );
}

/* ---------- Directorio + planes ---------- */
export function Directory({ items }: { items: Item[] }) {
  const { t, lang } = useLang();
  return (
    <section className="section container" id="negocios">
      <div className="section__head section__head--row">
        <div>
          <Reveal><p className="kicker">{t.directory.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.directory.title} key={t.directory.title} />
        </div>
        <Reveal delay={0.15}>
          <p className="lead">{t.directory.lead}</p>
          <div style={{ marginTop: 20 }}><Btn href="/marcas" variant="forest" arrow>{t.pages.seeAll}</Btn></div>
        </Reveal>
      </div>
      <div className="biz-grid">
        {items.slice(0, 3).map((b, i) => (
          <Reveal key={b.id} delay={i * 0.08}>
            <BrandCard b={b} lang={lang} t={t} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Para empresas ---------- */
export function Plans() {
  const { t } = useLang();
  return (
    <section className="section container" id="empresas" style={{ paddingTop: 0 }}>
      <div className="plans-head">
        <div>
          <Reveal><p className="kicker">{t.plans.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.plans.title} key={t.plans.title} />
        </div>
        <Reveal delay={0.15}><p className="lead">{t.plans.lead}</p></Reveal>
      </div>
      <div className="plans__grid">
        {t.plans.items.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.07}>
            <motion.div className={`plan ${i === 1 ? "plan--featured" : ""}`} whileHover={{ y: -6 }} transition={{ duration: 0.5, ease }}>
              <span className="plan__tag">{p.tag}</span>
              <h4>{p.name}</h4>
              <ul>{p.items.map((x) => <li key={x}>{x}</li>)}</ul>
              <Btn href="/empresas#registro" variant={i === 1 ? "achiote" : "ghost"} arrow>{t.plans.cta}</Btn>
            </motion.div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- La ciudad y su gente ---------- */
const mosaic = ["puerto-pucallpa", "artesania-shipibo", "platanos-mercado", "maloca-yarinacocha", "productos-mercado"];

export function People() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const up = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const down = useTransform(scrollYProgress, [0, 1], [-40, 40]);
  return (
    <section className="section people" id="cultura" ref={ref}>
      <div className="container people__in">
        <div className="people__copy">
          <Reveal><p className="kicker kicker--light">{t.people.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.people.title} key={t.people.title} />
          <Reveal delay={0.15}><p className="muted-light">{t.people.lead}</p></Reveal>
          <Reveal delay={0.25}><p className="people__quote serif-i">“{t.people.quote}”</p></Reveal>
        </div>
        <div className="mosaic">
          {mosaic.map((m, i) => {
            const ph = photo(m);
            return (
              <motion.figure key={m} className={`mosaic__item mosaic__item--${i + 1}`} style={{ y: i % 2 ? down : up }}>
                <Reveal y={50} delay={i * 0.06} className="mosaic__inner">
                  <Image src={ph.src} alt={ph.alt} fill sizes="(max-width: 860px) 50vw, 25vw" style={{ objectFit: "cover" }} />
                </Reveal>
                <figcaption>{ph.alt}</figcaption>
              </motion.figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Red de ciudades amazónicas ---------- */
const cities = [
  { c: "PUCALLPA", country: "Perú", now: true },
  { c: "IQUITOS", country: "Perú" },
  { c: "LETICIA", country: "Colombia" },
  { c: "MANAOS", country: "Brasil" },
];

export function Network() {
  const { t } = useLang();
  const bg = photo("ucayali-espacio");
  return (
    <section className="network" aria-labelledby="red-title">
      <div className="network__bg">
        <Image src={bg.src} alt={bg.alt} fill sizes="100vw" style={{ objectFit: "cover" }} />
      </div>
      <div className="container network__in">
        <Reveal><p className="kicker kicker--light">{t.network.kicker}</p></Reveal>
        <SplitTitle className="h2" text={t.network.title} key={t.network.title} />
        <Reveal delay={0.15}><p className="muted-light">{t.network.lead}</p></Reveal>
        <div className="network__grid">
          {cities.map((x, i) => (
            <Reveal key={x.c} delay={0.1 + i * 0.08}>
              <div className={`city ${x.now ? "city--now" : ""}`}>
                <span className="city__state">{x.now ? t.network.now : t.network.soon}</span>
                <b>VIVE</b>
                <strong>{x.c}</strong>
                <span className="city__country">{x.country}</span>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="network__note">{t.network.note} · Foto: {bg.author}</p>
      </div>
    </section>
  );
}

/* ---------- Agenda ---------- */
export function Events({ items }: { items: Item[] }) {
  const { t } = useLang();
  return (
    <section className="section container" id="eventos" style={{ paddingBottom: 0 }}>
      <div className="section__head section__head--row">
        <div>
          <Reveal><p className="kicker">{t.events.kicker}</p></Reveal>
          <SplitTitle className="h2" text={t.events.title} key={t.events.title} />
        </div>
        <Reveal delay={0.1}><Btn href="/eventos" variant="forest" arrow>{t.pages.seeAll}</Btn></Reveal>
      </div>
      <div className="events-embed"><EventsList items={items.slice(0, 3)} /></div>
    </section>
  );
}

/* ---------- Cierre ---------- */
export function Closing() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const r = useTransform(scrollYProgress, [0, 1], [72, 36]);
  const s = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["-12%", "0%"]);
  const img = photo("laguna-yarinacocha");
  return (
    <section className="closing-wrap container" ref={ref} id="contacto">
      <motion.div className="closing" style={{ borderRadius: r, scale: s }}>
        <motion.div className="closing__img" style={{ y: imgY }} aria-hidden>
          <Image src={img.src} alt="" fill sizes="(max-width: 1280px) 100vw, 1240px" style={{ objectFit: "cover" }} />
        </motion.div>
        <div className="closing__shade" aria-hidden />
        <div className="closing__in">
          <Reveal><p className="kicker kicker--light">{t.cta.kicker}</p></Reveal>
          <h2 className="closing__title">
            <SplitTitle as="span" className="closing__l1" text={t.cta.title} key={t.cta.title} />
            <SplitTitle as="span" className="closing__l2 serif-i" text={t.cta.accent} key={t.cta.accent} delay={0.15} />
          </h2>
          <Reveal delay={0.25}><p className="closing__lead">{t.cta.lead}</p></Reveal>
          <Reveal delay={0.35} className="closing__btns">
            <Btn href="/explorar" variant="achiote" size="lg" arrow>{t.cta.a}</Btn>
            <Btn href="/empresas" variant="glass" size="lg">{t.cta.b}</Btn>
          </Reveal>
        </div>
        <Link href="/explorar" className="closing__badge" aria-label={t.cta.a}>
          <svg viewBox="0 0 200 200" aria-hidden>
            <defs><path id="cbadge" d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" /></defs>
            <text><textPath href="#cbadge" textLength="486" lengthAdjust="spacingAndGlyphs">{t.cta.badge}</textPath></text>
          </svg>
          <span>↗</span>
        </Link>
        <p className="closing__credit">{img.alt} · {img.author}</p>
      </motion.div>
    </section>
  );
}
