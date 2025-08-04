
'use client';

/**
 * Converts an array of objects to a CSV string.
 */
export function jsonToCsv<T extends Record<string, any>>(jsonData: T[]): string {
  if (!jsonData || jsonData.length === 0) {
    return "";
  }

  const keys = Object.keys(jsonData[0]);
  const csvRows = [
    keys.join(','), // Header row
  ];

  for (const row of jsonData) {
    const values = keys.map(key => {
      const value = row[key];
      // Handle null, undefined, and values that need quoting
      if (value === null || value === undefined) {
        return '';
      }
      const stringValue = String(value);
      // Quote fields that contain commas, quotes, or newlines
      if (/[",\n]/.test(stringValue)) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    });
    csvRows.push(values.join(','));
  }

  return csvRows.join('\n');
}

/**
 * Triggers a file download in the browser.
 */
export function downloadCsv(csvString: string, filename: string): void {
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
