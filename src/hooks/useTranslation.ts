import { useAppTheme } from '../context/ThemeContext';
import { translations, Language } from '../lib/translations';

export function useTranslation() {
  const { language } = useAppTheme();
  
  const t = (path: string) => {
    const keys = path.split('.');
    let result: any = translations[language as Language] || translations['pt-BR'];
    
    for (const key of keys) {
      if (result[key] === undefined) return path;
      result = result[key];
    }
    
    return result;
  };

  return { t, language };
}
