"use client";

import Link from "next/link";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

type Variant = "achiote" | "forest" | "ghost" | "glass" | "light";

type Props = {
  children: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: Variant;
  size?: "md" | "lg";
  arrow?: boolean;
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  external?: boolean;
};

/**
 * Botón de la marca: se deja atraer suavemente por el cursor (magnético), el texto «rueda»
 * hacia arriba al pasar el mouse, un relleno sube desde abajo y la flecha gira.
 */
export default function Btn({ children, href, onClick, type = "button", variant = "achiote", size = "md", arrow = false, icon, className = "", disabled, external }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 });

  const move = (e: MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };

  const inner = (
    <motion.span
      ref={ref}
      className={`jbtn jbtn--${variant} jbtn--${size} ${className}`}
      style={{ x: sx, y: sy }}
      onMouseMove={move}
      onMouseLeave={leave}
      initial="rest"
      whileHover="hover"
      whileTap={{ scale: 0.96 }}
      animate="rest"
    >
      <motion.span className="jbtn__fill" variants={{ rest: { scaleY: 0 }, hover: { scaleY: 1 } }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
      {icon && <span className="jbtn__icon">{icon}</span>}
      <span className="jbtn__roll">
        <motion.span className="jbtn__t" variants={{ rest: { y: "0%" }, hover: { y: "-110%" } }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </motion.span>
        <motion.span className="jbtn__t jbtn__t--b" aria-hidden variants={{ rest: { y: "110%" }, hover: { y: "0%" } }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          {children}
        </motion.span>
      </span>
      {arrow && (
        <motion.span className="jbtn__arrow" variants={{ rest: { rotate: 0, x: 0 }, hover: { rotate: -45, x: 2 } }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          →
        </motion.span>
      )}
    </motion.span>
  );

  if (href) {
    if (external || href.startsWith("http")) {
      return <a href={href} target="_blank" rel="noreferrer" className="jbtn-wrap">{inner}</a>;
    }
    return <Link href={href} className="jbtn-wrap">{inner}</Link>;
  }
  return (
    <button type={type} onClick={onClick} className="jbtn-wrap" disabled={disabled}>
      {inner}
    </button>
  );
}
