"use client";

import { useLang } from "./Providers";
import type { Item } from "@/lib/schema";

/** Hay fuente = la información se confirmó en un medio u organismo y se muestra el sello. */
export const isVerified = (it: Item) => Boolean(it.source);

const host = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

const Check = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12 5 5 9-10" />
  </svg>
);

/** Sello pequeño para tarjetas. */
export function VerifiedTag({ item, tone = "light" }: { item: Item; tone?: "light" | "dark" }) {
  const { t } = useLang();
  if (!isVerified(item)) return null;
  return (
    <span className={`vtag vtag--${tone}`} title={`${t.verified.source}: ${String(item.source_name || host(String(item.source)))}`}>
      <Check /> {t.verified.tag}
    </span>
  );
}

/** Recuadro con la fuente y la fecha de revisión, para la página de detalle. */
export function VerifiedBox({ item }: { item: Item }) {
  const { t, lang } = useLang();
  if (!isVerified(item)) return null;
  const when = String(item.verified_at || "").slice(0, 10);
  const date = when ? new Date(when + "T12:00:00").toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { day: "numeric", month: "long", year: "numeric" }) : "";
  return (
    <div className="info vbox">
      <span className="vbox__head"><Check /> {t.verified.title}</span>
      <b>
        {t.verified.source}:{" "}
        <a href={String(item.source)} target="_blank" rel="noreferrer">
          {String(item.source_name || host(String(item.source)))} ↗
        </a>
      </b>
      {date && <small>{t.verified.checked} {date}</small>}
    </div>
  );
}
