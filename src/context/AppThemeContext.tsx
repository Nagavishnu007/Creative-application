import React, { createContext, useContext, useState, useEffect } from 'react';
import { type ThemeKey, type BrandPalette, COLOR_THEMES, applyTheme } from '../colorThemes';

export type AppPalette = BrandPalette;


interface AppThemeContextValue {
  themeKey: ThemeKey;
  palette: BrandPalette;
  setTheme: (key: ThemeKey) => void;
}

const STORAGE_KEY = 'vishnunest_color_theme';

const AppThemeContext = createContext<AppThemeContextValue>({
  themeKey: 'green',
  palette: COLOR_THEMES.green,
  setTheme: () => {},
});

export const AppThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeKey, setThemeKey] = useState<ThemeKey>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeKey | null;
    return stored && COLOR_THEMES[stored] ? stored : 'green';
  });

  const palette = COLOR_THEMES[themeKey];

  useEffect(() => {
    applyTheme(palette);
    localStorage.setItem(STORAGE_KEY, themeKey);
  }, [themeKey, palette]);

  const setTheme = (key: ThemeKey) => setThemeKey(key);

  return (
    <AppThemeContext.Provider value={{ themeKey, palette, setTheme }}>
      {children}
    </AppThemeContext.Provider>
  );
};

export const useAppTheme = () => useContext(AppThemeContext);
