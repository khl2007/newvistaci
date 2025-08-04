import { type ClassValue, clsx } from 'clsx';

// Color utility types
export interface ColorHSL {
  h: number;
  s: number;
  l: number;
}

export interface ThemeColors {
  primary: ColorHSL;
  secondary: ColorHSL;
  accent: ColorHSL;
  background: ColorHSL;
  foreground: ColorHSL;
  card: ColorHSL;
  cardForeground: ColorHSL;
  popover: ColorHSL;
  popoverForeground: ColorHSL;
  muted: ColorHSL;
  mutedForeground: ColorHSL;
  destructive: ColorHSL;
  destructiveForeground: ColorHSL;
  border: ColorHSL;
  input: ColorHSL;
  ring: ColorHSL;
}

// Default theme colors (modern, accessible palette)
export const DEFAULT_THEME: ThemeColors = {
  primary: { h: 221, s: 83, l: 53 }, // Blue
  secondary: { h: 210, s: 40, l: 96 }, // Light gray
  accent: { h: 210, s: 40, l: 96 }, // Light gray
  background: { h: 0, s: 0, l: 100 }, // White
  foreground: { h: 222, s: 84, l: 5 }, // Dark gray
  card: { h: 0, s: 0, l: 100 }, // White
  cardForeground: { h: 222, s: 84, l: 5 }, // Dark gray
  popover: { h: 0, s: 0, l: 100 }, // White
  popoverForeground: { h: 222, s: 84, l: 5 }, // Dark gray
  muted: { h: 210, s: 40, l: 96 }, // Light gray
  mutedForeground: { h: 215, s: 16, l: 47 }, // Medium gray
  destructive: { h: 0, s: 84, l: 60 }, // Red
  destructiveForeground: { h: 210, s: 40, l: 98 }, // Very light gray
  border: { h: 214, s: 32, l: 91 }, // Light gray
  input: { h: 214, s: 32, l: 91 }, // Light gray
  ring: { h: 221, s: 83, l: 53 }, // Blue
};

// Dark theme colors
export const DEFAULT_DARK_THEME: ThemeColors = {
  primary: { h: 217, s: 91, l: 60 }, // Bright blue
  secondary: { h: 217, s: 33, l: 18 }, // Dark gray
  accent: { h: 217, s: 33, l: 18 }, // Dark gray
  background: { h: 222, s: 85, l: 5 }, // Very dark gray
  foreground: { h: 210, s: 40, l: 98 }, // Very light gray
  card: { h: 222, s: 85, l: 5 }, // Very dark gray
  cardForeground: { h: 210, s: 40, l: 98 }, // Very light gray
  popover: { h: 222, s: 85, l: 5 }, // Very dark gray
  popoverForeground: { h: 210, s: 40, l: 98 }, // Very light gray
  muted: { h: 217, s: 33, l: 18 }, // Dark gray
  mutedForeground: { h: 215, s: 20, l: 65 }, // Medium gray
  destructive: { h: 0, s: 63, l: 31 }, // Dark red
  destructiveForeground: { h: 210, s: 40, l: 98 }, // Very light gray
  border: { h: 217, s: 33, l: 18 }, // Dark gray
  input: { h: 217, s: 33, l: 18 }, // Dark gray
  ring: { h: 224, s: 76, l: 94 }, // Very light blue
};

// Predefined color palettes
export const COLOR_PALETTES = {
  blue: {
    name: 'Ocean Blue',
    primary: { h: 221, s: 83, l: 53 },
    description: 'Professional and trustworthy'
  },
  green: {
    name: 'Emerald Green',
    primary: { h: 142, s: 76, l: 36 },
    description: 'Natural and growth-oriented'
  },
  purple: {
    name: 'Royal Purple',
    primary: { h: 262, s: 83, l: 58 },
    description: 'Creative and luxurious'
  },
  orange: {
    name: 'Sunset Orange',
    primary: { h: 25, s: 95, l: 53 },
    description: 'Energetic and friendly'
  },
  red: {
    name: 'Crimson Red',
    primary: { h: 0, s: 84, l: 60 },
    description: 'Bold and attention-grabbing'
  },
  teal: {
    name: 'Ocean Teal',
    primary: { h: 173, s: 58, l: 39 },
    description: 'Modern and sophisticated'
  },
  indigo: {
    name: 'Deep Indigo',
    primary: { h: 239, s: 84, l: 67 },
    description: 'Professional and reliable'
  },
  pink: {
    name: 'Rose Pink',
    primary: { h: 330, s: 81, l: 60 },
    description: 'Playful and creative'
  }
};

// Color conversion utilities
export function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToHsl(hex: string): ColorHSL {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { h: 0, s: 0, l: 0 };

  const r = parseInt(result[1], 16) / 255;
  const g = parseInt(result[2], 16) / 255;
  const b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function hslToString(h: number, s: number, l: number): string {
  return `${h} ${s}% ${l}%`;
}

export function hslStringToObject(hslStr: string): ColorHSL | null {
  if (!hslStr) return null;
  const match = hslStr.match(/(\d+(\.\d+)?)\s*(\d+(\.\d+)?)%\s*(\d+(\.\d+)?)%/);
  if (!match) return null;
  return {
    h: parseFloat(match[1]),
    s: parseFloat(match[3]),
    l: parseFloat(match[5])
  };
}

// Accessibility utilities
export function getContrastRatio(color1: ColorHSL, color2: ColorHSL): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getRelativeLuminance(color: ColorHSL): number {
  const { h, s, l } = color;
  const rgb = hslToRgb(h, s, l);
  const [r, g, b] = rgb.map(c => {
    c = c / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) {
    r = c; g = x; b = 0;
  } else if (60 <= h && h < 120) {
    r = x; g = c; b = 0;
  } else if (120 <= h && h < 180) {
    r = 0; g = c; b = x;
  } else if (180 <= h && h < 240) {
    r = 0; g = x; b = c;
  } else if (240 <= h && h < 300) {
    r = x; g = 0; b = c;
  } else if (300 <= h && h < 360) {
    r = c; g = 0; b = x;
  }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

export function isAccessible(foreground: ColorHSL, background: ColorHSL): boolean {
  const ratio = getContrastRatio(foreground, background);
  return ratio >= 4.5; // WCAG AA standard for normal text
}

// Theme generation utilities
export function generateThemeFromPrimary(primary: ColorHSL, isDark: boolean = false): ThemeColors {
  const baseTheme = isDark ? DEFAULT_DARK_THEME : DEFAULT_THEME;
  
  // Generate a more sophisticated theme based on the primary color
  const theme: ThemeColors = {
    ...baseTheme,
    primary,
    ring: primary,
    
    // Generate secondary color (complementary but softer)
    secondary: {
      h: (primary.h + 180) % 360, // Complementary hue
      s: Math.max(20, Math.min(60, primary.s * 0.6)), // Softer saturation
      l: isDark ? 20 : 96 // Light for light themes, dark for dark themes
    },
    
    // Generate accent color (analogous)
    accent: {
      h: (primary.h + 30) % 360, // Analogous hue
      s: Math.max(30, Math.min(70, primary.s * 0.8)), // Moderate saturation
      l: isDark ? 25 : 90 // Slightly darker/lighter than secondary
    },
    
    // Keep destructive red for consistency
    destructive: { h: 0, s: 84, l: 60 },
    destructiveForeground: isDark ? { h: 210, s: 40, l: 98 } : { h: 210, s: 40, l: 98 },
    
    // Generate muted colors based on primary
    muted: {
      h: primary.h,
      s: Math.max(5, Math.min(20, primary.s * 0.2)), // Very low saturation
      l: isDark ? 15 : 96 // Very light for light themes, very dark for dark themes
    },
    
    mutedForeground: {
      h: primary.h,
      s: Math.max(10, Math.min(30, primary.s * 0.3)), // Low saturation
      l: isDark ? 65 : 47 // Medium lightness
    },
    
    // Generate border color
    border: {
      h: primary.h,
      s: Math.max(10, Math.min(25, primary.s * 0.3)), // Low saturation
      l: isDark ? 18 : 91 // Light for light themes, dark for dark themes
    },
    
    // Generate input color
    input: {
      h: primary.h,
      s: Math.max(10, Math.min(25, primary.s * 0.3)), // Low saturation
      l: isDark ? 18 : 91 // Same as border
    }
  };
  
  return theme;
}

export function generateComplementaryColor(base: ColorHSL, lightnessAdjustment: number = 0): ColorHSL {
  return {
    h: (base.h + 180) % 360, // Complementary hue
    s: Math.max(0, Math.min(100, base.s * 0.8)), // Slightly less saturated
    l: Math.max(0, Math.min(100, base.l + (lightnessAdjustment * 100))) // Adjusted lightness
  };
}

// CSS variable generation
export function generateCSSVariables(theme: ThemeColors): string {
  const variables = Object.entries(theme).map(([key, color]) => {
    const cssVarName = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    return `--${cssVarName}: ${hslToString(color.h, color.s, color.l)};`;
  });
  
  return `:root {\n  ${variables.join('\n  ')}\n}`;
}

// Tailwind color palette generation
export function generateTailwindColors(primary: ColorHSL): Record<string, string> {
  const colors: Record<string, string> = {};
  
  // Generate 50-900 scale for primary
  for (let i = 50; i <= 900; i += 50) {
    const lightness = i === 50 ? 95 : i === 100 ? 90 : i === 900 ? 20 : 100 - i;
    colors[`primary-${i}`] = hslToString(primary.h, primary.s, lightness);
  }
  
  return colors;
}

// Theme validation
export function validateTheme(theme: Partial<ThemeColors>): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Check required colors
  const requiredColors = ['primary', 'background', 'foreground'];
  for (const color of requiredColors) {
    if (!theme[color as keyof ThemeColors]) {
      errors.push(`Missing required color: ${color}`);
    }
  }
  
  // Check accessibility
  if (theme.primary && theme.background) {
    if (!isAccessible(theme.primary, theme.background)) {
      errors.push('Primary color does not meet accessibility standards with background');
    }
  }
  
  if (theme.foreground && theme.background) {
    if (!isAccessible(theme.foreground, theme.background)) {
      errors.push('Foreground color does not meet accessibility standards with background');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// Utility function for class names
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Theme preset management
export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  isDark: boolean;
}

// Function to get theme presets dynamically
export function getThemePresets(): ThemePreset[] {
  return [
    {
      id: 'default',
      name: 'Default Light',
      description: 'Clean and professional light theme',
      colors: DEFAULT_THEME,
      isDark: false
    },
    {
      id: 'dark',
      name: 'Default Dark',
      description: 'Modern dark theme for reduced eye strain',
      colors: DEFAULT_DARK_THEME,
      isDark: true
    },
    {
      id: 'ocean',
      name: 'Ocean Blue',
      description: 'Calming blue theme inspired by the ocean',
      colors: generateThemeFromPrimary(COLOR_PALETTES.blue.primary, false),
      isDark: false
    },
    {
      id: 'emerald',
      name: 'Emerald Green',
      description: 'Natural green theme for growth and harmony',
      colors: generateThemeFromPrimary(COLOR_PALETTES.green.primary, false),
      isDark: false
    },
    {
      id: 'royal',
      name: 'Royal Purple',
      description: 'Luxurious purple theme for creativity',
      colors: generateThemeFromPrimary(COLOR_PALETTES.purple.primary, false),
      isDark: false
    },
    {
      id: 'sunset',
      name: 'Sunset Orange',
      description: 'Warm orange theme for energy and friendliness',
      colors: generateThemeFromPrimary(COLOR_PALETTES.orange.primary, false),
      isDark: false
    }
  ];
}

export const THEME_PRESETS: ThemePreset[] = getThemePresets(); 