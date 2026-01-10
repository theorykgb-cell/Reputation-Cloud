export type ThemeSlug = 'emerald' | 'sapphire' | 'amber' | 'midnight' | 'arctic';

export interface ThemeConfig {
  slug: ThemeSlug;
  name: string;
  description: string;
  preview: string;
  cssVariables: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
}

export const designThemes: Record<ThemeSlug, ThemeConfig> = {
  emerald: {
    slug: 'emerald',
    name: 'Изумрудный',
    description: 'Элегантный изумрудный дизайн с золотыми акцентами',
    preview: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #d4af37 100%)',
    cssVariables: {
      light: {
        '--primary': '160 84% 39%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '43 74% 53%',
        '--accent-foreground': '0 0% 0%',
        '--accent-border': '43 74% 43%',
        '--secondary': '152 28% 94%',
        '--secondary-foreground': '160 84% 25%',
        '--muted': '152 20% 96%',
        '--muted-foreground': '160 20% 40%',
        '--card': '0 0% 100%',
        '--card-foreground': '160 50% 10%',
        '--background': '150 30% 98%',
        '--foreground': '160 50% 10%',
        '--border': '152 20% 88%',
        '--ring': '160 84% 39%',
      },
      dark: {
        '--primary': '160 84% 45%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '43 74% 53%',
        '--accent-foreground': '0 0% 0%',
        '--accent-border': '43 74% 43%',
        '--secondary': '160 30% 15%',
        '--secondary-foreground': '152 20% 90%',
        '--muted': '160 20% 18%',
        '--muted-foreground': '152 20% 65%',
        '--card': '160 30% 8%',
        '--card-foreground': '152 20% 95%',
        '--background': '160 40% 5%',
        '--foreground': '152 20% 95%',
        '--border': '160 20% 20%',
        '--ring': '160 84% 45%',
      }
    }
  },
  sapphire: {
    slug: 'sapphire',
    name: 'Сапфировый',
    description: 'Современный бирюзово-голубой дизайн с фиолетовыми акцентами',
    preview: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 50%, #8b5cf6 100%)',
    cssVariables: {
      light: {
        '--primary': '173 80% 32%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '263 70% 58%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '263 70% 48%',
        '--secondary': '185 28% 94%',
        '--secondary-foreground': '173 80% 20%',
        '--muted': '185 20% 96%',
        '--muted-foreground': '173 20% 40%',
        '--card': '0 0% 100%',
        '--card-foreground': '173 50% 10%',
        '--background': '180 30% 98%',
        '--foreground': '173 50% 10%',
        '--border': '185 20% 88%',
        '--ring': '173 80% 32%',
      },
      dark: {
        '--primary': '173 80% 40%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '263 70% 65%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '263 70% 55%',
        '--secondary': '173 30% 15%',
        '--secondary-foreground': '185 20% 90%',
        '--muted': '173 20% 18%',
        '--muted-foreground': '185 20% 65%',
        '--card': '173 30% 8%',
        '--card-foreground': '185 20% 95%',
        '--background': '173 40% 5%',
        '--foreground': '185 20% 95%',
        '--border': '173 20% 20%',
        '--ring': '173 80% 40%',
      }
    }
  },
  amber: {
    slug: 'amber',
    name: 'Янтарный',
    description: 'Тёплый оранжево-янтарный дизайн с красными акцентами',
    preview: 'linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #ef4444 100%)',
    cssVariables: {
      light: {
        '--primary': '32 95% 44%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '0 84% 60%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '0 84% 50%',
        '--secondary': '38 28% 94%',
        '--secondary-foreground': '32 95% 25%',
        '--muted': '38 20% 96%',
        '--muted-foreground': '32 20% 40%',
        '--card': '0 0% 100%',
        '--card-foreground': '32 50% 10%',
        '--background': '40 30% 98%',
        '--foreground': '32 50% 10%',
        '--border': '38 20% 88%',
        '--ring': '32 95% 44%',
      },
      dark: {
        '--primary': '32 95% 50%',
        '--primary-foreground': '0 0% 0%',
        '--accent': '0 84% 60%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '0 84% 50%',
        '--secondary': '32 30% 15%',
        '--secondary-foreground': '38 20% 90%',
        '--muted': '32 20% 18%',
        '--muted-foreground': '38 20% 65%',
        '--card': '32 30% 8%',
        '--card-foreground': '38 20% 95%',
        '--background': '32 40% 5%',
        '--foreground': '38 20% 95%',
        '--border': '32 20% 20%',
        '--ring': '32 95% 50%',
      }
    }
  },
  midnight: {
    slug: 'midnight',
    name: 'Полночный',
    description: 'Глубокий тёмно-синий дизайн с неоновыми акцентами',
    preview: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #06b6d4 100%)',
    cssVariables: {
      light: {
        '--primary': '217 91% 53%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '187 96% 42%',
        '--accent-foreground': '0 0% 0%',
        '--accent-border': '187 96% 32%',
        '--secondary': '214 28% 94%',
        '--secondary-foreground': '217 91% 30%',
        '--muted': '214 20% 96%',
        '--muted-foreground': '217 20% 40%',
        '--card': '0 0% 100%',
        '--card-foreground': '217 50% 10%',
        '--background': '214 30% 98%',
        '--foreground': '217 50% 10%',
        '--border': '214 20% 88%',
        '--ring': '217 91% 53%',
      },
      dark: {
        '--primary': '217 91% 60%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '187 96% 50%',
        '--accent-foreground': '0 0% 0%',
        '--accent-border': '187 96% 40%',
        '--secondary': '217 40% 12%',
        '--secondary-foreground': '214 20% 90%',
        '--muted': '217 30% 15%',
        '--muted-foreground': '214 20% 65%',
        '--card': '217 50% 6%',
        '--card-foreground': '214 20% 95%',
        '--background': '217 60% 4%',
        '--foreground': '214 20% 95%',
        '--border': '217 30% 18%',
        '--ring': '217 91% 60%',
      }
    }
  },
  arctic: {
    slug: 'arctic',
    name: 'Арктический',
    description: 'Чистый минималистичный бело-серый дизайн с синими акцентами',
    preview: 'linear-gradient(135deg, #f1f5f9 0%, #94a3b8 50%, #3b82f6 100%)',
    cssVariables: {
      light: {
        '--primary': '220 14% 50%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '217 91% 60%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '217 91% 50%',
        '--secondary': '220 14% 96%',
        '--secondary-foreground': '220 14% 30%',
        '--muted': '220 10% 97%',
        '--muted-foreground': '220 10% 45%',
        '--card': '0 0% 100%',
        '--card-foreground': '220 14% 15%',
        '--background': '220 14% 99%',
        '--foreground': '220 14% 15%',
        '--border': '220 14% 90%',
        '--ring': '217 91% 60%',
      },
      dark: {
        '--primary': '220 14% 60%',
        '--primary-foreground': '0 0% 100%',
        '--accent': '217 91% 65%',
        '--accent-foreground': '0 0% 100%',
        '--accent-border': '217 91% 55%',
        '--secondary': '220 20% 15%',
        '--secondary-foreground': '220 10% 90%',
        '--muted': '220 15% 18%',
        '--muted-foreground': '220 10% 65%',
        '--card': '220 20% 8%',
        '--card-foreground': '220 10% 95%',
        '--background': '220 25% 5%',
        '--foreground': '220 10% 95%',
        '--border': '220 15% 20%',
        '--ring': '217 91% 65%',
      }
    }
  }
};

export const DEFAULT_THEME: ThemeSlug = 'sapphire';

export function getThemeBySlug(slug: string): ThemeConfig | undefined {
  return designThemes[slug as ThemeSlug];
}

export function getAllThemes(): ThemeConfig[] {
  return Object.values(designThemes);
}
