import React, { createContext, useContext, useState, ReactNode } from 'react';

type ThemeType = 'purple' | 'red' | 'lime' | 'blue' | 'gold';

interface ThemeConfig {
  primary: string;
  glow: string;
  bg: string;
  border: string;
}

const themes: Record<ThemeType, ThemeConfig> = {
  purple: { 
    primary: '#A855F7', 
    glow: 'shadow-[0_0_15px_#A855F7]',
    bg: 'bg-purple-900/20',
    border: 'border-purple-500/50'
  },
  red: { 
    primary: '#EF4444', 
    glow: 'shadow-[0_0_15px_#EF4444]',
    bg: 'bg-red-900/20',
    border: 'border-red-500/50'
  },
  lime: { 
    primary: '#84CC16', 
    glow: 'shadow-[0_0_15px_#84CC16]',
    bg: 'bg-lime-900/20',
    border: 'border-lime-500/50'
  },
  blue: { 
    primary: '#3B82F6', 
    glow: 'shadow-[0_0_15px_#3B82F6]',
    bg: 'bg-blue-900/20',
    border: 'border-blue-500/50'
  },
  gold: { 
    primary: '#F59E0B', 
    glow: 'shadow-[0_0_15px_#F59E0B]',
    bg: 'bg-amber-900/20',
    border: 'border-amber-500/50'
  },
};

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  config: ThemeConfig;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<ThemeType>('purple');

  return (
    <ThemeContext.Provider value={{ theme, setTheme, config: themes[theme] }}>
      <div 
        style={{ '--accent': themes[theme].primary } as React.CSSProperties} 
        className={`min-h-screen transition-all duration-500 ${themes[theme].glow}`}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
