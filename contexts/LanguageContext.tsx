import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const translations: Record<string, Record<string, string>> = {
  en: {
    scan: "Scan Leaf",
    schemes: "Government Schemes",
    research: "Agri Research",
    videos: "Videos",
    home: "Home",
    explore: "Explore",
    result: "Result"
  },
  hi: {
    scan: "पत्ती स्कैन करें",
    schemes: "सरकारी योजनाएं",
    research: "कृषि अनुसंधान",
    videos: "वीडियो",
    home: "होम",
    explore: "अन्वेषण",
    result: "परिणाम"
  },
  mr: {
    scan: "पान स्कॅन करा",
    schemes: "सरकारी योजना",
    research: "कृषी संशोधन",
    videos: "व्हिडिओ",
    home: "होम",
    explore: "एक्सप्लोर",
    result: "रिझल्ट"
  },
  kn: {
    scan: "ಎಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    schemes: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
    research: "ಕೃಷಿ ಸಂಶೋಧನೆ",
    videos: "ವೀಡಿಯೊ",
    home: "ಹೋಮ್",
    explore: "ಅನ್ವೇಷಣೆ",
    result: "ಫಲಿತಾಂಶ"
  }
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>('en');

  useEffect(() => {
    const loadLanguage = async () => {
      const storedLang = await AsyncStorage.getItem('language');
      if (storedLang) {
        setLanguageState(storedLang);
      }
    };
    loadLanguage();
  }, []);

  const setLanguage = async (lang: string) => {
    setLanguageState(lang);
    await AsyncStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language]?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};