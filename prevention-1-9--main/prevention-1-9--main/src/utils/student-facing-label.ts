export const sanitizeStudentFacingLabel = (label: string) =>
  label
    .replace(/\bSandbox(?:es)?\s+\d+(?:\.\d+)?\b/gi, '')
    .replace(/\b(?:3D|2D|Sandboxes?)\b/gi, '')
    .replace(/\s*[•:]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();