import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

type ThemeColor = 'default' | 'ocean' | 'emerald' | 'sunset' | 'midnight' | 'dark' | 'neo' | 'glass' | 'eco' | 'neon';

interface ThemeContextType {
  theme: ThemeColor;
  setTheme: (theme: ThemeColor) => void;
  language: 'pt-BR' | 'en';
  setLanguage: (lang: 'pt-BR' | 'en') => void;
  currency: string;
  setCurrency: (curr: string) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeColor>(() => {
    return (localStorage.getItem('app-theme') as ThemeColor) || 'default';
  });

  const [language, setLanguageState] = useState<'pt-BR' | 'en'>(() => {
    return (localStorage.getItem('app-lang') as 'pt-BR' | 'en') || 'pt-BR';
  });

  const [currency, setCurrencyState] = useState<string>(() => {
    return localStorage.getItem('app-currency') || 'BRL (R$)';
  });

  const setTheme = (newTheme: ThemeColor) => {
    setThemeState(newTheme);
    localStorage.setItem('app-theme', newTheme);
  };

  const setLanguage = (lang: 'pt-BR' | 'en') => {
    setLanguageState(lang);
    localStorage.setItem('app-lang', lang);
  };

  const setCurrency = (curr: string) => {
    setCurrencyState(curr);
    localStorage.setItem('app-currency', curr);
  };

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      const data = doc.data();
      if (data) {
        if (data.language) setLanguageState(data.language);
        if (data.currency) setCurrencyState(data.currency);
        if (data.theme) setThemeState(data.theme);
      }
    });

    return () => unsub();
  }, [auth.currentUser]);

  return (
    <ThemeContext.Provider value={{ 
      theme, setTheme, 
      language, setLanguage,
      currency, setCurrency 
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
}
