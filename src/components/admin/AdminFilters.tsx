"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { Search } from "lucide-react";

const OPTS = [["", "Todos"], ["publicado", "Publicados"], ["pendiente", "Pendientes"], ["oculto", "Ocultos"]] as const;

export default function AdminFilters({ q, estado, tally }: { q: string; estado: string; tally: Record<string, number> }) {
  const router = useRouter();
  const path = usePathname();
  const [text, setText] = useState(q);
  const go = (nq: string, ne: string) => {
    const p = new URLSearchParams();
    if (nq) p.set("q", nq);
    if (ne) p.set("estado", ne);
    router.replace(`${path}${p.size ? `?${p}` : ""}`);
  };
  return (
    <div className="vpa-filters">
      <form className="vsearch" onSubmit={(e) => { e.preventDefault(); go(text, estado); }}>
        <Search />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar por nombre…" aria-label="Buscar" />
      </form>
      <div className="vpa-chips" role="group" aria-label="Estado">
        {OPTS.map(([v, l]) => (
          <button key={v} aria-pressed={estado === v} onClick={() => go(text, v)} className={`vchip ${estado === v ? "is-on" : ""}`}>
            {estado === v && <motion.span layoutId="vchip-pill" className="vchip__pill vpa-gloss" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
            <span>{l}</span>
            <small>{tally[v] ?? 0}</small>
          </button>
        ))}
      </div>
    </div>
  );
}
