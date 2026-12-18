export function sanitizeStudentFacingCopy(value: string) {
  return value
    .replace(/\b(?:2D\s*(?:\/|&|\band\b)\s*3D|3D\s*(?:\/|&|\band\b)\s*2D)\b/gi, 'clinical models and labs')
    .replace(/\b(?:2D|3D)\s+(?:interactive\s+)?(?:clinical\s+)?(?:models?|viewers?|sandboxes?|labs?|studios?|simulators?|diagrams?|visuals?|visuali[sz]ations?)\b/gi, (match) =>
      /models?|viewers?|sandboxes?|studios?|simulators?/i.test(match) ? 'Clinical Model' : 'Clinical Lab'
    )
    .replace(/\b3D\b/gi, 'clinical model')
    .replace(/\b2D\b/gi, 'clinical lab')
    .replace(/\b(Lecture\s+)([1-9])\b/gi, (_match, prefix: string, number: string) => `${prefix}${number.padStart(2, '0')}`)
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const PRIVATE_COPY_KEYS = new Set(['id', 'modelType', 'sourcePdf', 'sourcePdfUrl']);

export function sanitizeStudentCopyTree<T>(value: T, key = ''): T {
  if (typeof value === 'string') {
    return (PRIVATE_COPY_KEYS.has(key) ? value : sanitizeStudentFacingCopy(value)) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeStudentCopyTree(item)) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [childKey, sanitizeStudentCopyTree(childValue, childKey)])
    ) as T;
  }
  return value;
}