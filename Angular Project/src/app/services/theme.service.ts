import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Theme = 'light' | 'dark';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'selected-theme';
  private currentThemeSubject = new BehaviorSubject<Theme>('light');
  public currentTheme$ = this.currentThemeSubject.asObservable();

  constructor() {
    this.loadTheme();
  }

  private loadTheme(): void {
    // Check for saved theme preference or default to 'light'
    let savedTheme = localStorage.getItem(this.THEME_KEY) as Theme;
    
    // If no saved theme, check system preference
    if (!savedTheme) {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        savedTheme = 'dark';
      } else {
        savedTheme = 'light';
      }
    }

    this.setTheme(savedTheme);
  }

  setTheme(theme: Theme): void {
    // Update the current theme
    this.currentThemeSubject.next(theme);
    
    // Save to localStorage
    localStorage.setItem(this.THEME_KEY, theme);
    
    // Apply theme to document
    this.applyTheme(theme);
  }

  toggleTheme(): void {
    const currentTheme = this.currentThemeSubject.value;
    const newTheme: Theme = currentTheme === 'light' ? 'dark' : 'light';
    this.setTheme(newTheme);
  }

  getCurrentTheme(): Theme {
    return this.currentThemeSubject.value;
  }

  isDarkMode(): boolean {
    return this.currentThemeSubject.value === 'dark';
  }

  isLightMode(): boolean {
    return this.currentThemeSubject.value === 'light';
  }

  private applyTheme(theme: Theme): void {
    // Remove existing theme class
    document.documentElement.removeAttribute('data-theme');
    
    // Add new theme class
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
    
    // Update meta theme-color for mobile browsers
    this.updateMetaThemeColor(theme);
  }

  private updateMetaThemeColor(theme: Theme): void {
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    
    const color = theme === 'dark' ? '#212529' : '#ffffff';
    metaThemeColor.setAttribute('content', color);
  }

  // Listen to system theme changes
  initSystemThemeListener(): void {
    if (window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      mediaQuery.addEventListener('change', (e) => {
        // Only update if user hasn't manually set a preference
        const savedTheme = localStorage.getItem(this.THEME_KEY);
        if (!savedTheme) {
          this.setTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  }

  // Get theme-specific icon
  getThemeIcon(): string {
    return this.isDarkMode() ? '☀️' : '🌙';
  }

  // Get theme display name
  getThemeDisplayName(): string {
    return this.isDarkMode() ? 'Dark Mode' : 'Light Mode';
  }

  // Get opposite theme name for toggle button
  getToggleThemeName(): string {
    return this.isDarkMode() ? 'Light Mode' : 'Dark Mode';
  }

  // Reset to system preference
  resetToSystemPreference(): void {
    localStorage.removeItem(this.THEME_KEY);
    this.loadTheme();
  }
} 