const titleSelector = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  '[role="tab"]',
  '[data-module-title]',
  '[data-module-heading]',
  '[data-module-badge]',
  '[data-section-title]',
  '[class*="module-title"]',
  '[class*="ModuleTitle"]',
  '[class*="module-header"]',
  '[class*="ModuleHeader"]',
  '[class*="section-title"]',
  '[class*="SectionTitle"]',
].join(',');

function sanitizeTitle(value: string) {
  if (!/\b(?:2D|3D|Sandbox|Sandboxes)\b/i.test(value)) return value;

  return value
    .replace(/\bInteractive\s+3D\s+Anatomy\s+&\s+Pathology\s+Sandboxes?\b/gi, 'Interactive Anatomy & Pathology')
    .replace(/\b3D\s+Interactive\s+Sandbox\s+(\d+)\b/gi, 'Interactive Lab $1')
    .replace(/\bSandbox\s+\d+(?:\.\d+)?\s*[:–—-]?\s*/gi, '')
    .replace(/\b(?:2D|3D(?!-Master)|Sandboxes?)\b/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.:;!?])/g, '$1')
    .trim();
}

function sanitizeElement(element: Element) {
  for (const attribute of ['aria-label', 'title']) {
    const value = element.getAttribute(attribute);
    if (value) {
      const cleanValue = sanitizeTitle(value);
      if (cleanValue !== value) element.setAttribute(attribute, cleanValue);
    }
  }

  if (element.childElementCount === 0) {
    const value = element.textContent ?? '';
    const cleanValue = sanitizeTitle(value);
    if (cleanValue !== value) element.textContent = cleanValue;
    return;
  }

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode();
  while (textNode) {
    const value = textNode.nodeValue ?? '';
    const cleanValue = sanitizeTitle(value);
    if (cleanValue !== value) textNode.nodeValue = cleanValue;
    textNode = walker.nextNode();
  }
}

function sanitizeSubtree(node: Node) {
  if (!(node instanceof Element)) return;
  if (node.matches(titleSelector)) sanitizeElement(node);
  node.querySelectorAll(titleSelector).forEach(sanitizeElement);
}

sanitizeSubtree(document.documentElement);

const observer = new MutationObserver(records => {
  records.forEach(record => {
    if (record.type === 'attributes') {
      const target = record.target as Element;
      if (target.matches(titleSelector)) sanitizeElement(target);
      return;
    }

    if (record.type === 'characterData') {
      const title = record.target.parentElement?.closest(titleSelector);
      if (title) sanitizeElement(title);
      return;
    }

    record.addedNodes.forEach(sanitizeSubtree);
  });
});

observer.observe(document.documentElement, {
  subtree: true,
  childList: true,
  characterData: true,
  attributes: true,
  attributeFilter: ['aria-label', 'title'],
});