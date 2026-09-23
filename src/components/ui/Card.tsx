import { motion, type HTMLMotionProps } from 'framer-motion';

const RISE = { hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } };

interface CardProps extends HTMLMotionProps<'div'> {
  delay?: number;
}

/** Motion wrapper shared by dashboard cards: fades/rises in, lifts gently on hover. */
export function Card({ delay = 0, className = '', children, ...rest }: CardProps) {
  return (
    <motion.div
      className={`card ${className}`.trim()}
      variants={RISE}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.35, delay }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 350, damping: 22 } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
