"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// El evento «se puede instalar» llega una sola vez y muy pronto: lo guardamos a nivel de módulo
// para que el aviso, el botón del pie y el del panel lo compartan aunque se monten después.
let deferred: PromptEvent | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let wired = false;

function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  // El script del <head> pudo atrapar el evento antes de que React cargara.
  const early = (window as Window & { __vpInstall?: PromptEvent }).__vpInstall;
  if (early) deferred = early;
  if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as PromptEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    localStorage.setItem("vp-installed", "1");
    emit();
  });
}

/** ¿Se está usando ya como app instalada? */
export function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

const isIOS = () =>
  typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios|edgios/i.test(navigator.userAgent);

export function useInstall() {
  const [, force] = useState(0);
  const [standalone, setStandalone] = useState(false);
  useEffect(() => {
    wire();
    setStandalone(isStandalone());
    const f = () => force((n) => n + 1);
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  }, []);
  const install = async () => {
    if (!deferred) return;
    const e = deferred;
    await e.prompt();
    await e.userChoice;
    deferred = null;
    emit();
  };
  return { canInstall: Boolean(deferred) && !standalone, standalone, install };
}

export default function InstallApp({ className, label }: { className?: string; label: string }) {
  const { canInstall, install } = useInstall();
  if (!canInstall) return null;
  return (
    <button type="button" className={className} onClick={install}>
      <DownloadIcon />
      {label}
    </button>
  );
}

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" /></svg>
);

/**
 * Aviso flotante para instalar. Sale solo si:
 * - el navegador permite instalar (Chrome/Edge/Android), o es un iPhone/iPad en Safari (ahí se explica cómo);
 * - no se está usando ya como app instalada;
 * - no se cerró en los últimos 7 días.
 * Si la app ya está instalada, Chrome deja de ofrecer la instalación y el aviso no aparece.
 */
export function InstallBanner({
  storageKey,
  icon,
  text,
  tone = "light",
}: {
  storageKey: string;
  icon: string;
  text: { title: string; text: string; cta: string; later: string; iosText: string; iosOk: string };
  tone?: "light" | "dark";
}) {
  const { canInstall, standalone, install } = useInstall();
  const [mode, setMode] = useState<null | "prompt" | "ios">(null);

  useEffect(() => {
    if (standalone) return setMode(null);
    const until = Number(localStorage.getItem(storageKey) ?? 0);
    if (until > Date.now()) return setMode(null);
    if (canInstall) {
      const t = setTimeout(() => setMode("prompt"), 2500); // sin interrumpir la entrada de la página
      return () => clearTimeout(t);
    }
    if (isIOS() && localStorage.getItem("vp-installed") !== "1") {
      const t = setTimeout(() => setMode("ios"), 4000);
      return () => clearTimeout(t);
    }
    setMode(null);
  }, [canInstall, standalone, storageKey]);

  const dismiss = () => {
    localStorage.setItem(storageKey, String(Date.now() + 7 * 864e5));
    setMode(null);
  };

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          className={`ibanner ibanner--${tone}`}
          role="dialog"
          aria-label={text.title}
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ibanner__icon" src={icon} alt="" width={48} height={48} />
          <div className="ibanner__txt">
            <b>{text.title}</b>
            <span>{mode === "ios" ? text.iosText : text.text}</span>
          </div>
          <div className="ibanner__btns">
            {mode === "prompt" ? (
              <>
                <button type="button" className="ibanner__later" onClick={dismiss}>{text.later}</button>
                <button type="button" className="ibanner__go" onClick={async () => { await install(); setMode(null); }}>
                  <DownloadIcon /> {text.cta}
                </button>
              </>
            ) : (
              <button type="button" className="ibanner__go" onClick={dismiss}>{text.iosOk}</button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
