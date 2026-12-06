import { useState, useEffect } from 'react';

/**
 * Is the page in dark mode?
 *
 * Source of truth is the attribute/class that ThemeInitializer sets (and
 * next-themes writes). The CSS-variable branch is a fallback for the window
 * between first paint and that effect, and it must compare **resolved** values:
 * getPropertyValue() returns "#000000"/"#ffffff", never the literal string
 * "var(--color-fg)".
 *
 * (A token-literals sweep once rewrote the comparisons to "var(--color-fg)",
 * which could never match the resolved value, so every path fell through to the
 * system preference. That is why the comparison reads the resolved fg here.)
 */
export const useDarkMode = () => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const systemPrefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

    const detectTheme = () => {
      try {
        const dataTheme = document.documentElement.getAttribute('data-theme');
        const hasDarkClass = document.documentElement.classList.contains('dark');

        if (dataTheme === 'dark' || hasDarkClass) {
          setIsDark(true);
          return;
        }
        if (dataTheme === 'light') {
          setIsDark(false);
          return;
        }

        // No explicit attribute yet: ask the browser which colour scheme it is
        // painting (next-themes writes `color-scheme`). This reads a keyword, not a
        // colour, so it cannot rot when the palette changes.
        const scheme = getComputedStyle(document.documentElement).colorScheme;
        if (scheme === 'dark') {
          setIsDark(true);
          return;
        }
        if (scheme === 'light') {
          setIsDark(false);
          return;
        }
        setIsDark(systemPrefersDark());
      } catch (error) {
        console.error('Theme detection error:', error);
        setIsDark(systemPrefersDark());
      }
    };

    detectTheme();

    const observer = new MutationObserver(detectTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const handleStorageChange = () => detectTheme();
    window.addEventListener('storage', handleStorageChange);

    const handleFocus = () => detectTheme();
    window.addEventListener('focus', handleFocus);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  return isDark;
};
