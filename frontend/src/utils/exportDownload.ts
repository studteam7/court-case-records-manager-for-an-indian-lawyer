import type { ExportResponse } from '../backend';

/**
 * Serializes the export response to JSON, handling bigint values,
 * and triggers a browser download of the resulting file.
 */
export function downloadExportAsJson(data: ExportResponse): void {
  // Create a deterministic filename with current date
  const date = new Date().toISOString().split('T')[0];
  const filename = `court-cases-export-${date}.json`;

  // Serialize with bigint support (convert to string for JSON compatibility)
  const jsonString = JSON.stringify(
    data,
    (key, value) => {
      // Convert bigint to string for JSON serialization
      if (typeof value === 'bigint') {
        return value.toString();
      }
      return value;
    },
    2 // Pretty print with 2-space indentation
  );

  // Create blob and trigger download
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  // Create temporary anchor element and trigger download
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();

  // Cleanup
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
