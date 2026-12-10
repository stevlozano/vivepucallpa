"use client";

import { avatarOf } from "@/lib/avatars";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useMotionValueEvent, useScroll, useSpring, AnimatePresence } from "motion/react";
import { useLang } from "./Providers";
import { Logo } from "./Logo";
import Btn from "./Btn";
import { ease } from "./Reveal";

// Páginas sin foto de portada: ahí la barra empieza en su versión clara (texto oscuro).
const noPhotoHero = ["/creditos"];

export default function Nav({ user = null, known = null }: { user?: { name: string; avatar?: string } | null; known?: { name: string; avatar?: string } | null }) {
  const pet = avatarOf(user?.avatar ?? known?.avatar);
  const { t, lang, setLang } = useLang();
  // Con sesión: «Mi cuenta». Sin sesión pero este celular ya se registró: «Ingresar». Si no: «Únete».
  const acctLabel = user ? t.account.nav : known ? t.account.signIn : t.account.join;
  const acctHref = user ? "/cuenta" : known ? "/cuenta?tab=login" : "/cuenta";
  const path = usePathname();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setCompact(v > 60);
    setHidden(v > 420 && v > prev + 2);
    if (v < prev - 2) setHidden(false);
  });
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (open) window.vpScroll?.stop();
    else window.vpScroll?.start();
  }, [open]);

  const links = [
    { href: "/explorar", label: t.nav.explore },
    { href: "/gastronomia", label: t.nav.food },
    { href: "/vivir", label: t.nav.live },
    { href: "/cultura", label: t.nav.culture },
    { href: "/eventos", label: t.nav.events },
    { href: "/noticias", label: t.news.nav },
    { href: "/marcas", label: t.nav.business },
  ];
  const isActive = (h: string) => path === h || path.startsWith(h + "/");
  const light = !noPhotoHero.includes(path) && !compact && !open;
  const pill = hover ?? links.find((l) => isActive(l.href))?.href ?? null;

  const LangToggle = ({ id }: { id: string }) => (
    <div className="lang" role="group" aria-label="Idioma / Language">
      {(["es", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l} className="lang__btn" aria-label={l === "es" ? "Español" : "English"}>
          {lang === l && <motion.span layoutId={`lang-pill-${id}`} className="lang__pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
          <span>{l.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      <motion.header
        className={`nav ${compact ? "nav--compact" : ""} ${light ? "nav--light" : ""} ${open ? "nav--open" : ""}`}
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: hidden && !open ? "-140%" : 0, opacity: 1 }}
        transition={{ duration: 0.7, ease }}
      >
        <Link href="/" aria-label="Vive Pucallpa, inicio" className="nav__logo">
          <Logo tone={light ? "light" : "color"} size={34} />
        </Link>
        <nav className="nav__links" aria-label="Principal" onMouseLeave={() => setHover(null)}>
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={isActive(l.href) ? "is-active" : ""}
              aria-current={isActive(l.href) ? "page" : undefined}
              onMouseEnter={() => setHover(l.href)}
              onFocus={() => setHover(l.href)}
            >
              {pill === l.href && <motion.span layoutId="nav-pill" className="nav__pill" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
        <div className="nav__right">
          <span className="nav__lang"><LangToggle id="bar" /></span>
          <Link href={acctHref} className={`nav__acct ${user ? "is-in" : known ? "is-known" : ""}`} aria-label={acctLabel}>
              <span className={`nav__avatar ${pet ? "nav__avatar--pet" : ""}`} style={pet ? { background: pet.bg } : undefined} aria-hidden>{pet ? pet.emoji : user ? user.name.trim()[0]?.toUpperCase() : known ? known.name[0]?.toUpperCase() : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
              )}</span>
              <span className="nav__accttxt">{acctLabel}</span>
            </Link>
          <span className="nav__cta">
            <Btn href="/empresas" variant="achiote">{t.nav.forBusiness}</Btn>
          </span>
          <button className={`nav__burger ${open ? "is-open" : ""}`} aria-label="Menú" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
        <motion.span className="nav__progress" style={{ scaleX: progress }} aria-hidden />
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: "inset(0 0 100% 0 round 0 0 40px 40px)" }}
            animate={{ clipPath: "inset(0 0 0% 0 round 0 0 0px 0px)" }}
            exit={{ clipPath: "inset(0 0 100% 0 round 0 0 40px 40px)" }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav className="menu__links" aria-label="Menú">
              {links.map((l, i) => (
                <motion.div key={l.href} className="menu__row" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ delay: 0.2 + i * 0.05, duration: 0.7, ease }}>
                  <Link href={l.href} className={isActive(l.href) ? "is-active" : ""}>
                    <small>0{i + 1}</small>
                    <span>{l.label}</span>
                    <em aria-hidden>↗</em>
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div className="menu__foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.5, duration: 0.5 }}>
              <LangToggle id="menu" />
              <Btn href={acctHref} variant="glass">{acctLabel}</Btn>
              <Btn href="/empresas" variant="achiote" arrow>{t.nav.forBusiness}</Btn>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
