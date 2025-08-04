/**
 * Utility functions for safely handling dictionary objects
 */

/**
 * Safely extracts a string value from a dictionary object
 * @param value - The dictionary value (could be string, object, or undefined)
 * @param fallback - Fallback string if value is not a string
 * @returns A string value
 */
export function getDictionaryText(value: any, fallback: string = ''): string {
  if (typeof value === 'string') {
    return value;
  }
  
  if (typeof value === 'object' && value !== null) {
    // If it's an object with language keys, try to get the first available value
    const firstValue = Object.values(value)[0];
    if (typeof firstValue === 'string') {
      return firstValue;
    }
  }
  
  return fallback;
}

/**
 * Safely extracts a string value from a nested dictionary object
 * @param obj - The dictionary object
 * @param path - The path to the value (e.g., 'main.welcome')
 * @param fallback - Fallback string if value is not found
 * @returns A string value
 */
export function getNestedDictionaryText(obj: any, path: string, fallback: string = ''): string {
  if (!obj || typeof obj !== 'object') {
    return fallback;
  }
  
  const keys = path.split('.');
  let current = obj;
  
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = current[key];
    } else {
      return fallback;
    }
  }
  
  return getDictionaryText(current, fallback);
}

/**
 * Safely extracts a string value from a dictionary object with language preference
 * @param value - The dictionary value
 * @param lang - The preferred language
 * @param fallback - Fallback string if value is not found
 * @returns A string value
 */
export function getLocalizedText(value: any, lang: string, fallback: string = ''): string {
  if (typeof value === 'string') {
    return value;
  }
  
  if (typeof value === 'object' && value !== null) {
    // Try to get the value for the specified language
    if (lang in value && typeof value[lang] === 'string') {
      return value[lang];
    }
    
    // Fallback to the first available value
    const firstValue = Object.values(value)[0];
    if (typeof firstValue === 'string') {
      return firstValue;
    }
  }
  
  return fallback;
} 