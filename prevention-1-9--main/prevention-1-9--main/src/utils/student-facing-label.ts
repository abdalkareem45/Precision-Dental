export const sanitizeStudentFacingLabel = (label: string) =>
  label
    .replace(/\b(?:2D|3D)\s+(?:interactive\s+)?(?:clinical\s+)?visuals?(?:izations?)?\s*(\d+)?\b/gi, (_match, number?: string) => `Clinical Lab${number ? ` ${number.padStart(2, '0')}` : ''}`)
    .replace(/\b(?:2D|3D)\s+(?:interactive\s+)?(?:clinical\s+)?(models?|labs?|sandboxes?|studios?|simulators?)\b/gi, (_match, item: string) => {
      const normalized = item.toLowerCase();
      if (normalized.startsWith('model')) return normalized.endsWith('s') ? 'Clinical Models' : 'Clinical Model';
      if (normalized.startsWith('lab')) return normalized.endsWith('s') ? 'Clinical Labs' : 'Clinical Lab';
      return 'Clinical Case Lab';
    })
    .replace(/\bInteractive\s+(?:Clinical\s+)?(?:Case\s+)?Models?\b/gi, 'Clinical Model')
    .replace(/\bInteractive\s+(?:Clinical\s+)?(?:Case\s+)?Labs?\b/gi, 'Clinical Lab')
    .replace(/\bClinical\s+Case\s+Models?\b/gi, 'Clinical Model')
    .replace(/\b(?:2D|3D|Sandboxes?)\b/gi, '')
    .replace(/\s*[•:]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();