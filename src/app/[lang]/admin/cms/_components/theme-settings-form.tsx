
'use client';

import { useEffect, useState, useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { saveSettings } from '../actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Palette, Eye, EyeOff, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  type ColorHSL,
  type ThemeColors,
  DEFAULT_THEME,
  DEFAULT_DARK_THEME,
  getThemePresets,
  COLOR_PALETTES,
  hslToString,
  hslStringToObject,
  hexToHsl,
  hslToHex,
  generateThemeFromPrimary,
  isAccessible,
  getContrastRatio,
  validateTheme,
  generateCSSVariables
} from '@/lib/theme-utils';

interface ColorPickerProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  showPreview?: boolean;
  className?: string;
}

function ColorPicker({ label, name, value, onChange, showPreview = true, className }: ColorPickerProps) {
  const [hexValue, setHexValue] = useState('#000000');

  useEffect(() => {
    const hslObj = hslStringToObject(value);
    if (hslObj) {
      setHexValue(hslToHex(hslObj.h, hslObj.s, hslObj.l));
    }
  }, [value]);

  const handleHslChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };
  
  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHex = e.target.value;
    setHexValue(newHex);
    const newHsl = hexToHsl(newHex);
    onChange(hslToString(newHsl.h, newHsl.s, newHsl.l));
  };

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={name}>{label}</Label>
      <div className="flex gap-2 items-center">
        <Input 
          id={name} 
          name={name} 
          value={value} 
          onChange={handleHslChange}
          placeholder="e.g., 210 40% 96.1%" 
          className="flex-1"
        />
        {showPreview && (
          <div className="relative h-10 w-10 shrink-0">
            <Input
              type="color"
              value={hexValue}
              onChange={handleHexChange}
              className="absolute inset-0 w-full h-full p-0 m-0 border-0 cursor-pointer rounded-md"
              style={{ appearance: 'none', padding: 0 }}
            />
          </div>
        )}
      </div>
      <p className="text-xs text-muted-foreground">Enter color as HSL values (e.g., `210 40% 96.1%`).</p>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="animate-spin mr-2" /> : <Palette className="mr-2" />}
      Save Theme
    </Button>
  );
}

interface ThemeSettingsFormProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  backgroundColor: string;
  cardColor: string;
  foregroundColor: string;
  primaryForegroundColor: string;
  secondaryForegroundColor: string;
}

export function ThemeSettingsForm(props: ThemeSettingsFormProps) {
  const [state, formAction] = useActionState(saveSettings, null);
  const { toast } = useToast();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  // Convert current settings to theme object
  const currentTheme: ThemeColors = {
    primary: hslStringToObject(props.primaryColor) || DEFAULT_THEME.primary,
    secondary: hslStringToObject(props.secondaryColor) || DEFAULT_THEME.secondary,
    accent: hslStringToObject(props.accentColor) || DEFAULT_THEME.accent,
    background: hslStringToObject(props.backgroundColor) || DEFAULT_THEME.background,
    foreground: hslStringToObject(props.foregroundColor) || DEFAULT_THEME.foreground,
    card: hslStringToObject(props.cardColor) || DEFAULT_THEME.card,
    cardForeground: hslStringToObject(props.primaryForegroundColor) || DEFAULT_THEME.cardForeground,
    popover: hslStringToObject(props.cardColor) || DEFAULT_THEME.popover,
    popoverForeground: hslStringToObject(props.primaryForegroundColor) || DEFAULT_THEME.popoverForeground,
    muted: hslStringToObject(props.secondaryColor) || DEFAULT_THEME.muted,
    mutedForeground: hslStringToObject(props.secondaryForegroundColor) || DEFAULT_THEME.mutedForeground,
    destructive: DEFAULT_THEME.destructive,
    destructiveForeground: DEFAULT_THEME.destructiveForeground,
    border: hslStringToObject(props.secondaryColor) || DEFAULT_THEME.border,
    input: hslStringToObject(props.secondaryColor) || DEFAULT_THEME.input,
    ring: hslStringToObject(props.primaryColor) || DEFAULT_THEME.ring,
  };

  const [themeState, setThemeState] = useState<ThemeColors>(currentTheme);

  const handleColorChange = (colorKey: keyof ThemeColors, value: string) => {
    const hslObj = hslStringToObject(value);
    if (hslObj) {
      setThemeState(prev => ({ ...prev, [colorKey]: hslObj }));
      // Clear preset selection when manually changing colors
      setSelectedPreset(null);
    }
  };

  const handlePresetChange = (presetId: string) => {
    const preset = getThemePresets().find(p => p.id === presetId);
    if (preset) {
      setThemeState(preset.colors);
      setIsDarkMode(preset.isDark);
      setSelectedPreset(presetId);
      toast({
        title: 'Theme Applied',
        description: `${preset.name} theme has been applied. Save to make it permanent.`,
      });
    }
  };

  const handleColorPaletteChange = (paletteKey: string) => {
    const palette = COLOR_PALETTES[paletteKey as keyof typeof COLOR_PALETTES];
    if (palette) {
      const newTheme = generateThemeFromPrimary(palette.primary, isDarkMode);
      setThemeState(newTheme);
      setSelectedPreset(null); // Clear preset selection
      toast({
        title: 'Color Palette Applied',
        description: `${palette.name} palette has been applied. Save to make it permanent.`,
      });
    }
  };

  const handleReset = () => {
    const defaultTheme = isDarkMode ? DEFAULT_DARK_THEME : DEFAULT_THEME;
    setThemeState(defaultTheme);
    setSelectedPreset('default');
    toast({
      title: 'Theme Reset',
      description: 'Theme has been reset to default. Save to apply changes.',
    });
  };

  // Validation
  const validation = validateTheme(themeState);
  const primaryBackgroundAccessible = isAccessible(themeState.primary, themeState.background);
  const foregroundBackgroundAccessible = isAccessible(themeState.foreground, themeState.background);

  useEffect(() => {
    if (state?.error) {
      toast({
        title: 'Error saving theme',
        description: state.error,
        variant: 'destructive',
      });
    } else if (state?.success) {
      toast({
        title: 'Theme Saved',
        description: 'Your theme has been saved successfully. Refresh to see the full effect.',
      });
    }
  }, [state, toast]);

  // Generate CSS variables for preview
  const cssVariables = generateCSSVariables(themeState);

  return (
    <>
      <form action={formAction}>
        {/* Hidden inputs for form submission */}
        <input type="hidden" name="theme_primary" value={hslToString(themeState.primary.h, themeState.primary.s, themeState.primary.l)} />
        <input type="hidden" name="theme_secondary" value={hslToString(themeState.secondary.h, themeState.secondary.s, themeState.secondary.l)} />
        <input type="hidden" name="theme_accent" value={hslToString(themeState.accent.h, themeState.accent.s, themeState.accent.l)} />
        <input type="hidden" name="theme_background" value={hslToString(themeState.background.h, themeState.background.s, themeState.background.l)} />
        <input type="hidden" name="theme_card" value={hslToString(themeState.card.h, themeState.card.s, themeState.card.l)} />
        <input type="hidden" name="theme_foreground" value={hslToString(themeState.foreground.h, themeState.foreground.s, themeState.foreground.l)} />
        <input type="hidden" name="theme_primary_foreground" value={hslToString(themeState.cardForeground.h, themeState.cardForeground.s, themeState.cardForeground.l)} />
        <input type="hidden" name="theme_secondary_foreground" value={hslToString(themeState.mutedForeground.h, themeState.mutedForeground.s, themeState.mutedForeground.l)} />

        <div className="space-y-6">
          {/* Theme Presets */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Quick Presets
              </CardTitle>
              <CardDescription>
                Choose from pre-designed themes or create your own custom theme.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {getThemePresets().map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetChange(preset.id)}
                    className={cn(
                      "p-3 border rounded-lg hover:border-primary transition-colors text-left",
                      selectedPreset === preset.id && "border-primary bg-primary/5"
                    )}
                    style={{
                      backgroundColor: `hsl(${preset.colors.background.h} ${preset.colors.background.s}% ${preset.colors.background.l}%)`,
                      color: `hsl(${preset.colors.foreground.h} ${preset.colors.foreground.s}% ${preset.colors.foreground.l}%)`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{
                          backgroundColor: `hsl(${preset.colors.primary.h} ${preset.colors.primary.s}% ${preset.colors.primary.l}%)`,
                        }}
                      />
                      <span className="font-medium text-sm">{preset.name}</span>
                    </div>
                    <p className="text-xs opacity-70">{preset.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Color Palettes */}
          <Card>
            <CardHeader>
              <CardTitle>Color Palettes</CardTitle>
              <CardDescription>
                Choose a color palette to automatically generate a harmonious theme.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Select onValueChange={handleColorPaletteChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a color palette" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(COLOR_PALETTES).map(([key, palette]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{
                            backgroundColor: `hsl(${palette.primary.h} ${palette.primary.s}% ${palette.primary.l}%)`,
                          }}
                        />
                        {palette.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Theme Customization */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Custom Theme</CardTitle>
                  <CardDescription>
                    Fine-tune your theme colors for the perfect look.
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {showPreview ? 'Hide' : 'Show'} Preview
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleReset}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="core" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="core">Core Colors</TabsTrigger>
                  <TabsTrigger value="semantic">Semantic Colors</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                </TabsList>

                <TabsContent value="core" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ColorPicker
                      label="Primary Color"
                      name="primary"
                      value={hslToString(themeState.primary.h, themeState.primary.s, themeState.primary.l)}
                      onChange={(value) => handleColorChange('primary', value)}
                    />
                    <ColorPicker
                      label="Background Color"
                      name="background"
                      value={hslToString(themeState.background.h, themeState.background.s, themeState.background.l)}
                      onChange={(value) => handleColorChange('background', value)}
                    />
                    <ColorPicker
                      label="Foreground Color"
                      name="foreground"
                      value={hslToString(themeState.foreground.h, themeState.foreground.s, themeState.foreground.l)}
                      onChange={(value) => handleColorChange('foreground', value)}
                    />
                    <ColorPicker
                      label="Card Color"
                      name="card"
                      value={hslToString(themeState.card.h, themeState.card.s, themeState.card.l)}
                      onChange={(value) => handleColorChange('card', value)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="semantic" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ColorPicker
                      label="Secondary Color"
                      name="secondary"
                      value={hslToString(themeState.secondary.h, themeState.secondary.s, themeState.secondary.l)}
                      onChange={(value) => handleColorChange('secondary', value)}
                    />
                    <ColorPicker
                      label="Accent Color"
                      name="accent"
                      value={hslToString(themeState.accent.h, themeState.accent.s, themeState.accent.l)}
                      onChange={(value) => handleColorChange('accent', value)}
                    />
                    <ColorPicker
                      label="Muted Color"
                      name="muted"
                      value={hslToString(themeState.muted.h, themeState.muted.s, themeState.muted.l)}
                      onChange={(value) => handleColorChange('muted', value)}
                    />
                    <ColorPicker
                      label="Border Color"
                      name="border"
                      value={hslToString(themeState.border.h, themeState.border.s, themeState.border.l)}
                      onChange={(value) => handleColorChange('border', value)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="preview" className="space-y-4">
                  {showPreview && (
                    <div className="space-y-4">
                      <style dangerouslySetInnerHTML={{ __html: cssVariables }} />
                      
                      {/* Accessibility Status */}
                      <div className="space-y-2">
                        <h4 className="font-medium">Accessibility Status</h4>
                        <div className="flex gap-2">
                          <Badge variant={primaryBackgroundAccessible ? "default" : "destructive"}>
                            {primaryBackgroundAccessible ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
                            Primary Contrast
                          </Badge>
                          <Badge variant={foregroundBackgroundAccessible ? "default" : "destructive"}>
                            {foregroundBackgroundAccessible ? <CheckCircle className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
                            Text Contrast
                          </Badge>
                        </div>
                      </div>

                      {/* Theme Preview */}
                      <div className="space-y-4 p-4 border rounded-lg" style={{ backgroundColor: `hsl(${themeState.background.h} ${themeState.background.s}% ${themeState.background.l}%)` }}>
                        <div className="space-y-2">
                          <h3 className="text-lg font-semibold" style={{ color: `hsl(${themeState.foreground.h} ${themeState.foreground.s}% ${themeState.foreground.l}%)` }}>
                            Theme Preview
                          </h3>
                          <p className="text-sm opacity-70" style={{ color: `hsl(${themeState.foreground.h} ${themeState.foreground.s}% ${themeState.foreground.l}%)` }}>
                            This is how your theme will look across the application.
                          </p>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button 
                            style={{
                              backgroundColor: `hsl(${themeState.primary.h} ${themeState.primary.s}% ${themeState.primary.l}%)`,
                              color: `hsl(${themeState.cardForeground.h} ${themeState.cardForeground.s}% ${themeState.cardForeground.l}%)`,
                            }}
                          >
                            Primary Button
                          </Button>
                          <Button 
                            variant="secondary"
                            style={{
                              backgroundColor: `hsl(${themeState.secondary.h} ${themeState.secondary.s}% ${themeState.secondary.l}%)`,
                              color: `hsl(${themeState.mutedForeground.h} ${themeState.mutedForeground.s}% ${themeState.mutedForeground.l}%)`,
                            }}
                          >
                            Secondary Button
                          </Button>
                        </div>

                        <div 
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: `hsl(${themeState.card.h} ${themeState.card.s}% ${themeState.card.l}%)` }}
                        >
                          <h4 className="font-medium mb-2" style={{ color: `hsl(${themeState.cardForeground.h} ${themeState.cardForeground.s}% ${themeState.cardForeground.l}%)` }}>
                            Card Component
                          </h4>
                          <p className="text-sm opacity-70" style={{ color: `hsl(${themeState.cardForeground.h} ${themeState.cardForeground.s}% ${themeState.cardForeground.l}%)` }}>
                            This is a sample card with your theme colors.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="border-t px-6 py-4">
              <SubmitButton />
            </CardFooter>
          </Card>
        </div>
      </form>
    </>
  );
}
