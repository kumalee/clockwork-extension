// Theme utilities for dark/light mode support
import { useState, useEffect } from 'react'

export type Theme = 'light' | 'dark' | 'system'

// Detect system theme preference
export function getSystemTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

// Apply theme to the document
export function applyTheme(theme: Theme = 'system'): void {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  
  // Remove existing theme classes
  root.classList.remove('light', 'dark')
  
  // Determine actual theme to apply
  const actualTheme = theme === 'system' ? getSystemTheme() : theme
  
  // Apply theme class
  root.classList.add(actualTheme)
  
  // Also set data attribute for CSS selectors that might need it
  root.setAttribute('data-theme', actualTheme)
}

// Listen for system theme changes
export function watchSystemTheme(callback: (theme: 'light' | 'dark') => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {} // No-op cleanup function
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  
  const handleChange = (e: MediaQueryListEvent) => {
    callback(e.matches ? 'dark' : 'light')
  }
  
  // Modern browsers
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  } 
  // Older browsers
  else if (mediaQuery.addListener) {
    mediaQuery.addListener(handleChange)
    return () => mediaQuery.removeListener(handleChange)
  }
  
  return () => {}
}

// Hook for React components to use theme
export function useTheme() {
  const [theme, setThemeState] = useState<'light' | 'dark'>(getSystemTheme())
  
  useEffect(() => {
    // Apply initial theme
    applyTheme('system')
    
    // Watch for system theme changes
    const cleanup = watchSystemTheme((systemTheme) => {
      setThemeState(systemTheme)
      applyTheme('system')
    })
    
    return cleanup
  }, [])
  
  return theme
}

