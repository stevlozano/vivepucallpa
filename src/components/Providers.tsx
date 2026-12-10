"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";

declare global {
  interface Window { vpScroll?: Lenis }
}
import { dictionaries, type Dict, type Lang } from "@/lib/content";

type LangCtx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };
const Ctx = createContext<LangCtx | null>(null);

export function useLang() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLang fuera de <Providers>");
  return v;
}

export default function Providers({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    const saved = localStorage.getItem("pc-lang");
    if (saved === "es" || saved === "en") setLangState(saved);
    else if (navigator.language && !navigator.language.startsWith("es")) setLangState("en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Desplazamiento suave (se desactiva si la persona prefiere menos movimiento)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.vpScroll = lenis;
    let id = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const el = document.querySelector(a.getAttribute("href")!);
      if (el) {
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { offset: -80 });
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", onClick);
      lenis.destroy();
      window.vpScroll = undefined;
    };
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("pc-lang", l);
  };

  return (
    <Ctx.Provider value={{ lang, t: dictionaries[lang], setLang }}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </Ctx.Provider>
  );
}
