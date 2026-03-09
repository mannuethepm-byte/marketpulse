import { useState, useEffect } from 'react';

export const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    // Get saved theme or default to system preference
    const savedTheme = localStorage.getItem('marketpulse-theme');
    if (savedTheme) return savedTheme;
    
    // Check system preference
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  const [systemTheme, setSystemTheme] = useState('light');

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    // Initial check
    handleChange(mediaQuery);

    // Add listener
    mediaQuery.addEventListener('change', handleChange);

    // Cleanup
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    
    // Save to localStorage
    localStorage.setItem('marketpulse-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const setThemeMode = (mode) => {
    if (mode === 'system') {
      setTheme(systemTheme);
    } else {
      setTheme(mode);
    }
  };

  const themeConfig = {
    current: theme,
    system: systemTheme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    isSystem: theme === systemTheme,
    colors: {
      background: theme === 'dark' ? '#0d2b1a' : '#fef9ef',
      surface: theme === 'dark' ? '#1a4a2e' : '#ffffff',
      primary: theme === 'dark' ? '#74c69d' : '#40916c',
      secondary: theme === 'dark' ? '#f4a228' : '#e76f1b',
      text: theme === 'dark' ? '#fef9ef' : '#0d2b1a',
      textSecondary: theme === 'dark' ? '#8a9e93' : '#6b756d',
      border: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
      shadow: theme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)'
    }
  };

  return {
    theme,
    systemTheme,
    toggleTheme,
    setThemeMode,
    themeConfig
  };
};
