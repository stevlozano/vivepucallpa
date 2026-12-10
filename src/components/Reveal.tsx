"use client";

import { Fragment } from "react";
import { motion, type HTMLMotionProps } from "motion/react";

/** Curva suave usada en todo el sitio: arranca rápido y se posa despacio. */
export const ease = [0.22, 1, 0.36, 1] as const;

type Props = HTMLMotionProps<"div"> & { delay?: number; y?: number; as?: "div" | "li" };

export default function Reveal({ delay = 0, y = 36, as = "div", children, ...rest }: Props) {
  const C = (as === "li" ? motion.li : motion.div) as typeof motion.div;
  return (
    <C
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </C>
  );
}

/** Título que aparece palabra por palabra. */
export function SplitTitle({ text, className, as = "h2", delay = 0 }: { text: string; className?: string; as?: "h1" | "h2" | "span"; delay?: number }) {
  const Tag = as === "h1" ? motion.h1 : as === "span" ? motion.span : motion.h2;
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ staggerChildren: 0.06, delayChildren: delay }}
      aria-label={text}
    >
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="word-mask" aria-hidden>
            <motion.span
              className="word"
              variants={{ hidden: { y: "110%" }, show: { y: "0%" } }}
              transition={{ duration: 0.9, ease }}
            >
              {w}
            </motion.span>
          </span>{" "}
        </Fragment>
      ))}
    </Tag>
  );
}
