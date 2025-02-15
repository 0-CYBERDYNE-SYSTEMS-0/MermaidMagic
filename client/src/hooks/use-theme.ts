import { create } from 'zustand';

type Theme = 'light' | 'dark';

interface ThemeStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const useThemeStore = create<ThemeStore>((set) => ({
  theme: (typeof window !== 'undefined' && 
    (localStorage.getItem('theme') as Theme || 
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'))) || 'light',
  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    set({ theme });
  },
}));

export function useTheme() {
  const { theme, setTheme } = useThemeStore();
  return { theme, setTheme };
}
