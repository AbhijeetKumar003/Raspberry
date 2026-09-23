import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface IconButtonProps extends HTMLMotionProps<'button'> {
  label: string;
  active?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, active = false, className = '', children, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type="button"
      className={`icon-btn ${active ? 'is-active' : ''} ${className}`.trim()}
      aria-label={label}
      title={label}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      {...rest}
    >
      {children}
    </motion.button>
  );
});
