import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

export const PageWrapper = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => {
  const location = useLocation();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`p-4 sm:p-6 lg:p-8 w-full max-w-full ${className}`}
    >
      {children}
    </motion.div>
  );
};
