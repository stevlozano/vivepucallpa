"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/** Punto que sigue al cursor con retraso suave y crece sobre enlaces y botones (solo con mouse). */
export default function Cursor() {
  const [on, setOn] = useState(false);
  const [big, setBig] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.5 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setBig(!!(e.target as HTMLElement).closest("a, button, [role=button], input, select, textarea, label"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!on) return null;
  return (
    <motion.div
      className="cursor"
      aria-hidden
      style={{ x: sx, y: sy }}
      animate={{ width: big ? 46 : 10, height: big ? 46 : 10, opacity: big ? 0.35 : 0.9 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    />
  );
}
