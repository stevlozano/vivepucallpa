"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";

const HANDLE = 120;
const PAD = 8;
const SPRING = { type: "spring", stiffness: 380, damping: 32, mass: 0.8 } as const;

/** «Desliza para ingresar»: el botón se arrastra con resorte y deja una estela. Enter o clic también envían. */
export default function SlideToSubmit({ label, loading = false, onComplete }: { label: string; loading?: boolean; onComplete: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0);
  const x = useMotionValue(0);
  const [done, setDone] = useState(false);
  const fill = useTransform(x, (v) => v + HANDLE);
  const hint = useTransform(x, [0, Math.max(max, 1) * 0.45], [1, 0]);
  const fillOpacity = useTransform(x, [0, Math.max(max, 1)], [0.06, 0.3]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setMax(el.clientWidth - HANDLE - PAD * 2));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!loading && done) {
      const t = setTimeout(() => { setDone(false); animate(x, 0, SPRING); }, 300);
      return () => clearTimeout(t);
    }
  }, [loading, done, x]);

  const complete = () => {
    setDone(true);
    animate(x, max, SPRING);
    onComplete();
  };

  return (
    <div ref={track} className="slide" style={{ padding: PAD }}>
      <motion.div aria-hidden className="slide__fill" style={{ left: PAD, top: PAD, bottom: PAD, width: fill, opacity: fillOpacity }} />
      <motion.span aria-hidden style={{ opacity: hint }} className="slide__hint">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} animate={{ opacity: [0.2, 1, 0.2], x: [0, 4, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}>›</motion.span>
        ))}
      </motion.span>
      <motion.button
        type="button"
        aria-label={label}
        drag={loading ? false : "x"}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.04}
        dragMomentum={false}
        onDragEnd={() => (x.get() > max * 0.8 ? complete() : animate(x, 0, SPRING))}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), complete())}
        onClick={() => x.get() < 4 && complete()}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        style={{ x, width: HANDLE, touchAction: "none" }}
        className="slide__handle"
      >
        {loading ? <motion.span className="slide__spin" animate={{ rotate: 360 }} transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }} /> : label}
      </motion.button>
    </div>
  );
}
