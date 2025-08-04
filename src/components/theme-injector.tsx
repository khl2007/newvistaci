
import { getCachedSettings } from '@/lib/settings';
import { generateCSSVariables, DEFAULT_THEME } from '@/lib/theme-utils';

// This is a server component that fetches theme settings and injects them as a style tag.
// It's designed to be used in the <head> of the main layout.
export async function ThemeInjector() {
    const themeKeys = [
        'theme_primary',
        'theme_secondary',
        'theme_accent',
        'theme_background',
        'theme_card',
        'theme_foreground',
        'theme_primary_foreground',
        'theme_secondary_foreground',
    ];

    try {
        const settings = await getCachedSettings();

        // Check if we have any custom theme settings
        const hasCustomTheme = themeKeys.some(key => settings[key]);
        
        if (!hasCustomTheme) {
            return null;
        }

        // Build theme object from settings
        const themeColors = {
            primary: settings.theme_primary || `${DEFAULT_THEME.primary.h} ${DEFAULT_THEME.primary.s}% ${DEFAULT_THEME.primary.l}%`,
            secondary: settings.theme_secondary || `${DEFAULT_THEME.secondary.h} ${DEFAULT_THEME.secondary.s}% ${DEFAULT_THEME.secondary.l}%`,
            accent: settings.theme_accent || `${DEFAULT_THEME.accent.h} ${DEFAULT_THEME.accent.s}% ${DEFAULT_THEME.accent.l}%`,
            background: settings.theme_background || `${DEFAULT_THEME.background.h} ${DEFAULT_THEME.background.s}% ${DEFAULT_THEME.background.l}%`,
            foreground: settings.theme_foreground || `${DEFAULT_THEME.foreground.h} ${DEFAULT_THEME.foreground.s}% ${DEFAULT_THEME.foreground.l}%`,
            card: settings.theme_card || `${DEFAULT_THEME.card.h} ${DEFAULT_THEME.card.s}% ${DEFAULT_THEME.card.l}%`,
            cardForeground: settings.theme_primary_foreground || `${DEFAULT_THEME.cardForeground.h} ${DEFAULT_THEME.cardForeground.s}% ${DEFAULT_THEME.cardForeground.l}%`,
            popover: settings.theme_card || `${DEFAULT_THEME.popover.h} ${DEFAULT_THEME.popover.s}% ${DEFAULT_THEME.popover.l}%`,
            popoverForeground: settings.theme_primary_foreground || `${DEFAULT_THEME.popoverForeground.h} ${DEFAULT_THEME.popoverForeground.s}% ${DEFAULT_THEME.popoverForeground.l}%`,
            muted: settings.theme_secondary || `${DEFAULT_THEME.muted.h} ${DEFAULT_THEME.muted.s}% ${DEFAULT_THEME.muted.l}%`,
            mutedForeground: settings.theme_secondary_foreground || `${DEFAULT_THEME.mutedForeground.h} ${DEFAULT_THEME.mutedForeground.s}% ${DEFAULT_THEME.mutedForeground.l}%`,
            destructive: `${DEFAULT_THEME.destructive.h} ${DEFAULT_THEME.destructive.s}% ${DEFAULT_THEME.destructive.l}%`,
            destructiveForeground: `${DEFAULT_THEME.destructiveForeground.h} ${DEFAULT_THEME.destructiveForeground.s}% ${DEFAULT_THEME.destructiveForeground.l}%`,
            border: settings.theme_secondary || `${DEFAULT_THEME.border.h} ${DEFAULT_THEME.border.s}% ${DEFAULT_THEME.border.l}%`,
            input: settings.theme_secondary || `${DEFAULT_THEME.input.h} ${DEFAULT_THEME.input.s}% ${DEFAULT_THEME.input.l}%`,
            ring: settings.theme_primary || `${DEFAULT_THEME.ring.h} ${DEFAULT_THEME.ring.s}% ${DEFAULT_THEME.ring.l}%`,
        };

        // Generate CSS variables
        const cssVariables = Object.entries(themeColors)
            .map(([key, value]) => `--${key}: ${value};`)
            .join('\n  ');

        const dynamicStyle = `:root {
  ${cssVariables}
}`;

        return <style dangerouslySetInnerHTML={{ __html: dynamicStyle }} />;
    } catch (error) {
        console.error("Failed to fetch theme settings for injection:", error);
        return null;
    }
}
