const shellId = 'precision-dental-lecture-shell';
const runtimeFooterSelector = '.pd-shell-global-footer';
const creditPrefix = /^(?:(?:assist(?:ant)?\.?\s+)?(?:prof(?:essor)?\.?\s+)?dr\.?|(?:assist(?:ant)?\.?\s+)?prof(?:essor)?\.?|lecturer(?:\s+name)?|instructor)\b/i;

function sanitizeStudentText(value) {
  return value
    .replace(/\b3D\s+Clinical\s+Models\b/gi, 'Clinical topics & cases')
    .replace(/\b3D\s+models?\b/gi, 'Clinical topics & cases')
    .replace(/\bpp\.\s*\d+(?:\s*[–—-]\s*\d+)?\b/gi, '')
    .replace(/\b(?:2D|3D)\s+Interactive\s+(?:Sandbox|Lab)\s+(\d+(?:\.\d+)?)\b/gi, (_, number) => `LAB ${number} • CLINICAL TOPIC EXPLORER`)
    .replace(/\b(?:2D|3D)\s+(?:Interactive\s+)?(?:Sandboxes?|Labs?|Studios?|Visualizers?|Simulators?)\b/gi, 'Clinical case labs')
    .replace(/\bInteractive\s+Sandboxes?\b/gi, 'Clinical case labs')
    .replace(/\bSandboxes?\b/gi, 'Clinical case labs')
    .replace(/\b(?:2D|3D(?!-Master))\b/gi, '')
    .replace(/\b(lecture)\s+([1-9])(?=\b)/gi, (_, label, number) => `${label === label.toUpperCase() ? 'LECTURE' : 'Lecture'} 0${number}`)
    .replace(/\b(?:(?:Assist(?:ant)?\.?\s+)?(?:Prof(?:essor)?\.?\s+)?)Dr\.?\s+[A-Z][A-Za-z'.-]*(?:\s+[A-Z][A-Za-z'.-]*){0,6}\s*(?:[·,|–—-]\s*)?/g, '')
    .replace(/\b(?:Assist(?:ant)?\.?\s+)?Prof(?:essor)?\.?\s+[A-Z][A-Za-z'.-]*(?:\s+[A-Z][A-Za-z'.-]*){0,6}\s*(?:[·,|–—-]\s*)?/g, '')
    .replace(/\b(?:Lecturer|Instructor)\s*:\s*/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.:;!?])/g, '$1');
}

function hideLegacyUi(root) {
  root.querySelectorAll('[data-lecturer],[data-lecturer-name],[class~="lecturer"],[class~="instructor"],[class~="faculty-name"]').forEach(element => {
    element.hidden = true;
  });
  root.querySelectorAll('p,small,span,li').forEach(element => {
    const text = element.textContent.trim();
    if (text.length <= 240 && creditPrefix.test(text)) element.hidden = true;
  });
  root.querySelectorAll('a,button,[role="button"]').forEach(element => {
    if (element.closest(`#${shellId}`)) return;
    const href = element.getAttribute('href') ?? '';
    const label = `${element.textContent} ${element.getAttribute('aria-label') ?? ''} ${element.getAttribute('title') ?? ''}`;
    const pdfIcon = !element.textContent.trim() && Boolean(element.querySelector('svg')) && /\bpdf\b/i.test(label);
    if (/\.pdf(?:$|[?#])/i.test(href) || /(?:source|view|download|open)\s+(?:lecture\s+)?pdf\b|\bpdf\s+(?:source|download|icon)\b|mark\s+as\s+studied|open\s+progress\s+dashboard/i.test(label) || pdfIcon) {
      element.hidden = true;
    }
    if (element.matches('[data-theme-toggle],[data-pd-theme-toggle],[aria-label*="theme" i],[aria-label^="Switch to" i][aria-label*="mode" i]')) {
      element.hidden = true;
    }
  });
  root.querySelectorAll('p,small,div,span,footer,[class*="lecture-source" i],[class*="source-material" i],[class*="citation" i],[data-role="source-citation"],.lecture-source-footer').forEach(element => {
    if (/^(?:source\s*:\s*|lecture\s+source\s+material\b|source\s+material\b)/i.test(element.textContent.trim())) {
      element.hidden = true;
    }
  });
  root.querySelectorAll('footer').forEach(element => {
    if (element.closest(`#${shellId},[role="dialog"]`) || element.querySelector('button')) return;
    element.hidden = true;
  });
}

function normalizeText(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement?.closest(`#${shellId},script,style,pre,code,textarea`)) continue;
    const text = sanitizeStudentText(node.nodeValue);
    if (text !== node.nodeValue) node.nodeValue = text;
  }
}

function normalizeAttributes(root) {
  root.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(element => {
    for (const attribute of ['aria-label', 'title', 'placeholder', 'alt']) {
      const value = element.getAttribute(attribute);
      if (value === null) continue;
      const normalized = sanitizeStudentText(value).trim();
      if (normalized !== value) element.setAttribute(attribute, normalized);
    }
  });
}

function getSiteRootPrefix() {
  const stylesheetHref = document.querySelector('link[href$="student-ui-standards.css"]')?.getAttribute('href');
  return stylesheetHref?.replace(/student-ui-standards\.css(?:[?#].*)?$/, '') || '../';
}

function appendUnifiedFooter() {
  if (window.self !== window.top || document.getElementById(shellId) || document.querySelector(runtimeFooterSelector)) return;
  const footer = document.createElement('footer');
  footer.className = 'pd-shell-global-footer';
  footer.dataset.pdRuntimeFooter = '';
  footer.innerHTML = `<a class="pd-shell-global-brand" href="../index.html"><svg class="pd-shell-global-mark" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M27 22C20 22 15 29 15 39c0 12 7 22 10 36 2 8 6 12 10 12s7-7 10-16c2-6 8-6 10 0 3 9 6 16 10 16s8-4 10-12c3-14 10-24 10-36 0-10-6-17-14-17s-14 4-21 4-15-4-23-4Z" fill="#0B1F4D" stroke="#C9A24B" stroke-width="4.5" stroke-linejoin="round"/><path d="M30 29c-6 0-9 5-9 12 0 9 6 18 8 30 1.5 6 4 9 6 9s4-6 7-13c2.5-7 13.5-7 16 0 2.5 7 4.5 13 7 13s4.5-3 6-9c2-12 8-21 8-30 0-7-4-12-9-12-7 0-13 4-20 4s-14-4-20-4Z" fill="#1B3A8C"/><path d="M12 63c16 2 40-8 60-35l-8-3 20-10-4 22-5-6C55 58 29 72 12 63Z" fill="#C9A24B" stroke="#C9A24B" stroke-width="2.4" stroke-linejoin="round"/><circle cx="88" cy="12" r="5" fill="#C9A24B"/></svg><span class="pd-shell-global-brand-copy"><span class="pd-shell-global-brand-name">PRECISION DENTAL</span><span class="pd-shell-global-arabic" lang="ar" dir="rtl">دقة الأسنان</span></span></a><p class="pd-shell-global-tagline">5th-Year Dental Curriculum • All 9 Subjects</p><p class="pd-shell-global-disclaimer">For educational purposes only. Clinical decisions require professional assessment and current clinical guidance.</p><nav class="pd-shell-global-links" aria-label="Footer"><a href="../index.html">Home</a><a href="../index.html#feedback">Feedback &amp; contact</a></nav>`;
  const siteRootPrefix = getSiteRootPrefix();
  footer.innerHTML = footer.innerHTML
    .replaceAll('href="../index.html#feedback"', `href="${siteRootPrefix}index.html#feedback"`)
    .replaceAll('href="../index.html"', `href="${siteRootPrefix}index.html"`);
  document.body.append(footer);
}

function startStudentUi() {
  const root = document.getElementById('root');
  if (!root || root.dataset.pdUiRuntime === 'ready' || document.getElementById(shellId)) return;
  root.dataset.pdUiRuntime = 'ready';
  document.documentElement.dataset.pdTheme = 'dark';
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.classList.add('dark');
  if (!document.body.dataset.pdSubject && /oral-med-12-main/i.test(window.location.pathname)) {
    document.body.dataset.pdSubject = 'oral-medicine';
  }
  const forceDarkTheme = () => {
    root.querySelectorAll('[data-theme="light"],[data-endo-theme="light"],.endo-curriculum[data-endo-theme],.prostho-studio[data-theme]').forEach(element => {
      if (element.hasAttribute('data-theme')) element.setAttribute('data-theme', 'dark');
      if (element.hasAttribute('data-endo-theme')) element.setAttribute('data-endo-theme', 'dark');
    });
  };
  forceDarkTheme();
  hideLegacyUi(root);
  normalizeText(root);
  normalizeAttributes(root);
  appendUnifiedFooter();
  const observer = new MutationObserver(() => {
    if (document.getElementById(shellId)) {
      observer.disconnect();
      document.querySelector('[data-pd-runtime-footer]')?.remove();
      return;
    }
    forceDarkTheme();
    hideLegacyUi(root);
    normalizeText(root);
    normalizeAttributes(root);
    appendUnifiedFooter();
  });
  observer.observe(root, { attributes: true, attributeFilter: ['aria-label', 'title', 'placeholder', 'alt', 'data-theme', 'data-endo-theme'], childList: true, characterData: true, subtree: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startStudentUi, { once: true });
} else {
  startStudentUi();
}