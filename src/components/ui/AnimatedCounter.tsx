import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export const AnimatedCounter = ({ value, duration = 2 }: { value: number; duration?: number }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (inView) {
      let start = 0;
      const end = value;
      if (start === end) return;
      
      const totalMilSecDur = duration * 1000;
      const incrementTime = (totalMilSecDur / end) * 0.5;
      
      const timer = setInterval(() => {
        start += 1;
        setCount(start);
        if (start === end) clearInterval(timer);
      }, incrementTime);
      
      return () => clearInterval(timer);
    }
  }, [value, duration, inView]);

  return <motion.span ref={ref}>{count}</motion.span>;
};
