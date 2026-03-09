import { Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.js';

export const ThemeToggle = ({ compact = false }) => {
  const { theme, systemTheme, toggleTheme, setThemeMode, themeConfig } = useTheme();

  const handleThemeChange = (mode) => {
    setThemeMode(mode);
  };

  if (compact) {
    return (
      <button
        onClick={toggleTheme}
        className="theme-toggle-compact"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: themeConfig.colors.text,
          transition: 'all 0.2s ease'
        }}
        title={`Current theme: ${theme}. Click to toggle.`}
      >
        {themeConfig.isDark ? (
          <Sun size={20} />
        ) : (
          <Moon size={20} />
        )}
      </button>
    );
  }

  return (
    <div className="theme-toggle" style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '4px',
      background: themeConfig.colors.surface,
      borderRadius: '12px',
      border: `1px solid ${themeConfig.colors.border}`
    }}>
      <button
        onClick={() => handleThemeChange('light')}
        className={`theme-option ${theme === 'light' ? 'active' : ''}`}
        style={{
          padding: '8px 12px',
          border: 'none',
          borderRadius: '8px',
          background: theme === 'light' ? themeConfig.colors.primary : 'none',
          color: theme === 'light' ? 'white' : themeConfig.colors.textSecondary,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          transition: 'all 0.2s ease'
        }}
        title="Light theme"
      >
        <Sun size={16} />
        <span>Light</span>
      </button>

      <button
        onClick={() => handleThemeChange('system')}
        className={`theme-option ${theme === systemTheme && theme !== 'light' && theme !== 'dark' ? 'active' : ''}`}
        style={{
          padding: '8px 12px',
          border: 'none',
          borderRadius: '8px',
          background: theme === systemTheme && theme !== 'light' && theme !== 'dark' ? themeConfig.colors.primary : 'none',
          color: theme === systemTheme && theme !== 'light' && theme !== 'dark' ? 'white' : themeConfig.colors.textSecondary,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          transition: 'all 0.2s ease'
        }}
        title={`System theme (${systemTheme})`}
      >
        <Monitor size={16} />
        <span>System</span>
      </button>

      <button
        onClick={() => handleThemeChange('dark')}
        className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
        style={{
          padding: '8px 12px',
          border: 'none',
          borderRadius: '8px',
          background: theme === 'dark' ? themeConfig.colors.primary : 'none',
          color: theme === 'dark' ? 'white' : themeConfig.colors.textSecondary,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '14px',
          transition: 'all 0.2s ease'
        }}
        title="Dark theme"
      >
        <Moon size={16} />
        <span>Dark</span>
      </button>
    </div>
  );
};

export default ThemeToggle;
