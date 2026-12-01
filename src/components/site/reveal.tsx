import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Reveal saat scroll pola beUI (design.md §16):
 * ease-out cubic-bezier(0.16,1,0.3,1), hanya transform+opacity, <300ms untuk UI kecil
 * dan 500ms untuk blok besar; reduced-motion = tanpa transform, state langsung tampil.
 */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
