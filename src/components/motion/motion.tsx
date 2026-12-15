"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Children } from "react";

const ease = [0.16, 1, 0.3, 1] as const;

// Catatan: sengaja nggak pakai <MotionConfig> global. MotionConfig membaca
// jam saat render dan bikin Next 16 gagal prerender. Preferensi reduced
// motion dibaca per komponen lewat useReducedMotion().

export function Stagger({
  children,
  className,
  delay = 0,
  gap = 0.07,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  gap?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduce ? 0 : gap,
            delayChildren: reduce ? 0 : delay,
          },
        },
      }}
    >
      {Children.map(children, (child, i) => (
        <motion.div
          key={i}
          variants={{
            hidden: { y: reduce ? 0 : 14 },
            show: {
              y: 0,
              transition: { duration: reduce ? 0 : 0.5, ease },
            },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ y: reduce ? 0 : 18 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reduce ? 0 : 0.55, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

export function Press({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      whileHover={reduce ? undefined : { scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
    >
      {children}
    </motion.div>
  );
}

export function SlideUp({
  children,
  className,
  delay = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ y: reduce ? 0 : 28 }}
      animate={{ y: 0 }}
      transition={{ duration: reduce ? 0 : 0.55, ease, delay }}
    >
      {children}
    </motion.div>
  );
}
