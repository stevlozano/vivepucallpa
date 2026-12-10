"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X, type LucideIcon } from "lucide-react";

const SPRING = { type: "spring", stiffness: 420, damping: 36 } as const;

/** Modal del panel: se monta dentro de .vpa (hereda el tema claro/oscuro), cierra con Escape, la X o tocando fuera. */
export default function Modal({
  open,
  onClose,
  eyebrow,
  title,
  icon: Icon,
  tone = "default",
  size = "lg",
  children,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  icon?: LucideIcon;
  tone?: "default" | "danger";
  size?: "sm" | "lg";
  children: React.ReactNode;
}) {
  const [host, setHost] = useState<Element | null>(null);
  useEffect(() => setHost(document.querySelector(".vpa") ?? document.body), []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    document.documentElement.classList.add("vpa-lock");
    return () => {
      document.removeEventListener("keydown", key);
      document.documentElement.classList.remove("vpa-lock");
    };
  }, [open, onClose]);

  if (!host) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className={`vmodal vmodal--${size} vmodal--${tone}`} data-lenis-prevent role="dialog" aria-modal="true" aria-label={title}>
          <motion.div className="vmodal__veil" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
          <motion.div
            className="vmodal__panel"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={SPRING}
          >
            <header className="vmodal__head">
              {Icon && <span className="vmodal__icon"><Icon /></span>}
              <div className="vmodal__titles">
                {eyebrow && <p>{eyebrow}</p>}
                <h2>{title}</h2>
              </div>
              <button type="button" className="vbtn vbtn--icon vmodal__x" onClick={onClose} aria-label="Cerrar"><X /></button>
            </header>
            <div className="vmodal__body">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    host
  );
}
