import { useCallback, useState } from 'react';

export default function useTheme() {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  const toggle = useCallback(() => {
    setDark((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next);
      }
      try {
        localStorage.setItem('skillswap-theme', next ? 'dark' : 'light');
      } catch {
        /* private mode */
      }
      return next;
    });
  }, []);

  return { dark, toggle };
}