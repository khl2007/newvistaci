'use server';
/**
 * @fileOverview An AI flow for generating color themes for the website.
 *
 * - generateTheme - A function that generates a color theme based on a text prompt.
 * - GenerateThemeInput - The input type for the generateTheme function.
 * - GenerateThemeOutput - The return type for the generateTheme function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateThemeInputSchema = z.object({
  prompt: z.string().describe('A text description of the desired color theme (e.g., "dark and modern with gold accents", "light and airy with pastel colors").'),
});
export type GenerateThemeInput = z.infer<typeof GenerateThemeInputSchema>;

const hslColorSchema = z.string().describe("A color in HSL format, like '210 40% 96.1%'. It must be three space-separated values: Hue (0-360), Saturation (0-100%), and Lightness (0-100%).");

const GenerateThemeOutputSchema = z.object({
  primary: hslColorSchema,
  secondary: hslColorSchema,
  accent: hslColorSchema,
  background: hslColorSchema,
  card: hslColorSchema,
  foreground: hslColorSchema,
});
export type GenerateThemeOutput = z.infer<typeof GenerateThemeOutputSchema>;

export async function generateTheme(input: GenerateThemeInput): Promise<GenerateThemeOutput> {
  return generateThemeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateThemePrompt',
  input: { schema: GenerateThemeInputSchema },
  output: { schema: GenerateThemeOutputSchema },
  prompt: `You are an expert UI/UX designer specializing in color theory and web aesthetics. Your task is to generate a color theme for a modern cinema website based on the user's prompt.

You must return a complete theme with six HSL color values. The HSL values MUST be in the format "H S% L%" (e.g., "210 40% 96.1%").

- **Primary**: The main brand color, used for buttons and highlights.
- **Secondary**: A less prominent color, used for secondary elements.
- **Accent**: A color for UI elements like borders or hover states.
- **Background**: The main page background color.
- **Card**: The background color for card components. This should be slightly different from the main background.
- **Foreground**: The main text color. It must have good contrast with the background and card colors.

User Prompt: {{{prompt}}}

Generate the HSL color theme now.`,
});

const generateThemeFlow = ai.defineFlow(
  {
    name: 'generateThemeFlow',
    inputSchema: GenerateThemeInputSchema,
    outputSchema: GenerateThemeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input, { model: 'googleai/gemini-1.5-flash-latest' });
    return output!;
  }
);
