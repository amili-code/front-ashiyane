// contexts/ThemeContext.js
import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      // Use system preference only if no saved theme
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      setTheme(systemTheme);
    }
    
    // Load animations state from localStorage
    const savedAnimations = localStorage.getItem('animationsEnabled');
    if (savedAnimations !== null) {
      setAnimationsEnabled(savedAnimations === 'true');
    }
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    
    // Apply theme and save to localStorage
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    
    // Save animations state to localStorage and apply to document
    localStorage.setItem('animationsEnabled', animationsEnabled.toString());
    
    if (animationsEnabled) {
      document.documentElement.classList.remove('animations-disabled');
    } else {
      document.documentElement.classList.add('animations-disabled');
    }
  }, [animationsEnabled, isMounted]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  
  const toggleAnimations = () => setAnimationsEnabled(prev => !prev);

  const value = {
    theme,
    animationsEnabled,
    toggleTheme,
    toggleAnimations,
    isMounted
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};