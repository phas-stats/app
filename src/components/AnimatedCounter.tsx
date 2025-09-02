import { useState, useEffect, useRef } from 'react';

const easeOutExpo = (t: number) => {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
};

const AnimatedCounter = ({ end, duration = 2000 }: { end: number, duration?: number }) => {
  const [count, setCount] = useState(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const start = 0;
    const startTime = Date.now();

    const animateCount = () => {
      const now = Date.now();
      const progress = (now - startTime) / duration;
      const easedProgress = easeOutExpo(progress);
      const currentCount = Math.min(start + (end - start) * easedProgress, end);

      setCount(currentCount);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animateCount);
      } else {
        setCount(end); // Ensure it ends exactly on the end value
      }
    };

    frameRef.current = requestAnimationFrame(animateCount);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [end, duration]);

  return <span>{Math.floor(count).toLocaleString()}</span>;
};

export default AnimatedCounter;
