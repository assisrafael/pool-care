import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useState } from 'preact/hooks';
import { load, save } from './storage.ts';

export const themes = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof themes)[number];

// The script in index.html repeats the saved key, this query and these colours, to set the theme
// before the first paint.
const darkQuery = '(prefers-color-scheme: dark)';
/** The colour of the header band (--header in app.css), for the phone's status bar. */
const headerColours = { light: '#075e73', dark: '#0b3f4e' };

export function isTheme(value: unknown): value is Theme {
  return themes.some((theme) => theme === value);
}

function setMeta(name: string, content: string) {
  document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', content);
}

function show(dark: boolean) {
  const shown = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = shown;
  setMeta('color-scheme', shown);
  setMeta('theme-color', headerColours[shown]);
}

const ThemeContext = createContext<{ theme: Theme; setTheme: (theme: Theme) => void }>({
  theme: 'auto',
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: ComponentChildren }) {
  const [theme, setState] = useState<Theme>(() => load('theme', 1, isTheme) ?? 'auto');

  useLayoutEffect(() => {
    if (theme !== 'auto') {
      show(theme === 'dark');
      return undefined;
    }
    const phone = matchMedia(darkQuery);
    const follow = () => show(phone.matches);
    follow();
    phone.addEventListener('change', follow);
    return () => phone.removeEventListener('change', follow);
  }, [theme]);

  function setTheme(next: Theme) {
    setState(next);
    save('theme', 1, next);
  }

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
