import type { Variants } from "framer-motion";

// Calm, premium motion: small opacity + y fades, short durations, soft easing.
// No bouncing, no scale pops. Used consistently across surfaces.

const ease = [0.22, 1, 0.36, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.04, delayChildren: 0.02 },
  },
};
