"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useLang } from "./Providers";
import { Logo } from "./Logo";
import Btn from "./Btn";
import { ease } from "./Reveal";
import InstallApp, { InstallBanner } from "./InstallApp";

/** Hora local de Pucallpa (UTC−5), viva. */
function PucallpaClock({ lang }: { lang: "es" | "en" }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const tz = "America/Lima";
  const hm = now ? new Intl.DateTimeFormat("es-PE", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz }).format(now) : "--:--";
  const ss = now ? new Intl.DateTimeFormat("es-PE", { second: "2-digit", timeZone: tz }).format(now).padStart(2, "0") : "--";
  const day = now ? new Intl.DateTimeFormat(lang === "es" ? "es-PE" : "en-US", { weekday: "long", day: "numeric", month: "long", timeZone: tz }).format(now) : "";
  return (
    <div className="clock" suppressHydrationWarning>
      <span className="clock__time">{hm}<small>{ss}</small></span>
      <span className="clock__day">{day}</span>
    </div>
  );
}

export default function Footer() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const bigY = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);
  const waveX = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);

  const cols = [
    { title: t.footer.discover, links: [["/explorar", t.nav.explore], ["/gastronomia", t.nav.food], ["/cultura", t.nav.culture], ["/eventos", t.nav.events], ["/noticias", t.news.nav]] },
    { title: t.footer.live, links: [["/vivir", t.nav.live], ["/marcas", t.nav.business], ["/empresas", t.nav.forBusiness], ["/#mapa", t.map.kicker], ["/cuenta", t.account.nav]] },
    { title: t.footer.brandCol, links: [["/brand", t.footer.brand], ["/creditos", t.footer.credits]] },
  ];

  return (
    <footer className="foot" ref={ref}>
      <InstallBanner storageKey="vp-install-later" icon="/icons/vive-192.png" text={t.installBanner} />
      {/* El río: olas que se mueven solas y con el scroll */}
      <motion.div className="foot__river" style={{ x: waveX }} aria-hidden>
        <svg viewBox="0 0 2880 120" preserveAspectRatio="none">
          <path className="foot__w1" d="M0 60c240 40 480 40 720 0s480-40 720 0 480 40 720 0 480-40 720 0 480 40 720 0 480-40 720 0v60H0z" />
          <path className="foot__w2" d="M0 80c240-30 480-30 720 0s480 30 720 0 480-30 720 0 480 30 720 0 480-30 720 0 480 30 720 0v40H0z" />
        </svg>
      </motion.div>

      <div className="container foot__top">
        <div className="foot__brand">
          <Logo tone="light" size={44} />
          <p>{t.footer.line}</p>
          <div className="foot__now">
            <p className="foot__nowlabel">{t.footer.now}</p>
            <PucallpaClock lang={lang} />
            <p className="foot__climate"><span>UTC −5</span><span>{t.footer.climate}</span></p>
          </div>
        </div>
        {cols.map((c, ci) => (
          <motion.div
            key={c.title}
            className="foot__col"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease, delay: 0.08 * ci }}
          >
            <h4>{c.title}</h4>
            <ul>
              {c.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="foot__link">
                    <span>{label}</span>
                    <em aria-hidden>↗</em>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <div className="foot__big" aria-hidden>
        <motion.p style={{ y: bigY }}>
          Vive <span className="serif-i">Pucallpa</span>
        </motion.p>
      </div>

      <div className="container foot__bottom">
        <span>© {new Date().getFullYear()} Vive Pucallpa · {t.footer.made}</span>
        <span className="foot__coords">8°22′ S · 74°33′ O</span>
        <InstallApp className="foot__install" label={t.account.install} />
        <Btn variant="glass" onClick={() => (window.vpScroll ? window.vpScroll.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}>{t.footer.top + " ↑"}</Btn>
      </div>
    </footer>
  );
}
