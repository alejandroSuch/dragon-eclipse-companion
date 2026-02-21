import type { Variants, Transition } from 'framer-motion';

export const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 } as Transition,
  },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25 } as Transition },
};
