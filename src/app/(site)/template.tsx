"use client";

import { motion } from "motion/react";

// Transición entre páginas: una cortina verde sube y el contenido aparece suave.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.div
        className="curtain"
        aria-hidden
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
      >
        {children}
      </motion.div>
    </>
  );
}
