"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import { useLang } from "./Providers";
import { ease } from "./Reveal";
import { photo } from "@/lib/photos";
import Btn from "./Btn";

const hero = photo("puerto-callao-aereo");

export default function Hero() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 22, mass: 0.4 });
  const imgScale = useTransform(p, [0, 1], [1.08, 1.22]);
  const imgY = useTransform(p, [0, 1], ["0%", "12%"]);
  const textY = useTransform(p, [0, 1], [0, -140]);
  const fade = useTransform(p, [0, 0.6], [1, 0]);
  const radius = useTransform(p, [0, 1], [0, 48]);

  return (
    <section className="hero" ref={ref} id="inicio">
      <motion.div className="hero__frame" style={{ borderBottomLeftRadius: radius, borderBottomRightRadius: radius }}>
        <motion.div className="hero__img" style={{ scale: imgScale, y: imgY }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6, ease }}>
          <Image src={hero.src} alt={hero.alt} fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        </motion.div>
        <div className="hero__shade" />

        {/* anillo punteado que gira lento: la ciudad como punto de encuentro */}
        <motion.svg className="hero__ring" viewBox="0 0 200 200" aria-hidden animate={{ rotate: 360 }} transition={{ duration: 90, repeat: Infinity, ease: "linear" }}>
          <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(242,235,221,.45)" strokeWidth=".6" strokeDasharray="1 5" />
        </motion.svg>

        <motion.div className="hero__content container" style={{ y: textY, opacity: fade }}>
          <motion.p className="hero__kicker" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.3 }}>
            {t.hero.kicker}
          </motion.p>
          <h1 className="hero__title" key={t.hero.title1}>
            {[t.hero.title1, t.hero.title2].map((w, i) => (
              <span className="word-mask" key={i}>
                <motion.span className={`word ${i === 1 ? "serif-i" : ""}`} initial={{ y: "110%" }} animate={{ y: "0%" }} transition={{ duration: 1.2, ease, delay: 0.45 + i * 0.14 }}>
                  {w}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero__lead" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.9 }}>
            {t.hero.lead}
          </motion.p>
          <motion.form
            className="search"
            role="search"
            action="/marcas"
            initial={{ opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease, delay: 1.05 }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" fill="none" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            <label className="search__field">
              <span>{t.hero.searchLabel}</span>
              <input name="q" placeholder={t.hero.search} />
            </label>
            <button className="btn btn--achiote">{t.hero.searchBtn}</button>
          </motion.form>
          <motion.div className="hero__btns" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.25 }}>
            <Btn href="/explorar" variant="glass" arrow>{t.hero.a}</Btn>
            <Btn href="/marcas" variant="glass">{t.hero.b}</Btn>
          </motion.div>
        </motion.div>

        <motion.div className="hero__foot container" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}>
          <span className="hero__caption">
            <i /> {t.hero.caption} · Foto: {hero.author}, {hero.license}
          </span>
          <span className="hero__scroll">
            {t.hero.scroll}
            <motion.b animate={{ y: [0, 8, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}>↓</motion.b>
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
