import { motion, useReducedMotion, type Transition } from 'framer-motion';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const hoverTransition: Transition = { duration: 0.2 };

export default function GlassCard({ children, className = '', onClick, hoverable = false }: GlassCardProps) {
  const shouldReduceMotion = useReducedMotion();

  const motionProps = hoverable && !shouldReduceMotion ? {
    whileHover: { y: -4, scale: 1.01 },
    whileTap: { scale: 0.99 },
    transition: hoverTransition,
  } : {};

  return (
    <motion.div
      {...motionProps}
      onClick={onClick}
      className={`
        h-full
        bg-white/80 dark:bg-white/5
        backdrop-blur-xl
        border border-gray-200 dark:border-white/10
        shadow-md dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]
        rounded-2xl
        transition-colors duration-200
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
    >
      {children}
    </motion.div>
  );
}
