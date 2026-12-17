const SHELL_ID = 'precision-dental-lecture-shell';
const STYLE_ID = 'precision-dental-lecture-shell-styles';
const LEGACY_STYLE_ID = 'precision-dental-lecture-shell-legacy-styles';
const NAVIGATION_EVENT = 'precision-dental:shell-navigate';

let currentConfig = null;
let currentActiveKey = null;
let roadmapObservers = [];
let contentObserver = null;
let embeddedObservers = [];
let roadmapTimer = null;
let previousRoadmapEntries = [];

const ROADMAP_STEPS = {
  'crown-and-bridge': ['Indications & diagnosis', 'Preparation taper & finish lines', 'Tissue management & impression', 'Try-in & cementation', 'Board exam quiz'],
  prosthodontics: ['ACP diagnostic criteria', 'Anatomical landmarks & relief areas', 'Clinical impression & occlusion', 'Clinical pearls', 'Board exam quiz'],
  endodontics: ['Pulp & periapical diagnosis', 'Working length & apex locator', 'Canal preparation', 'Obturation & sealers', 'Board exam quiz'],
  'oral-surgery': ['Surgical anatomy', 'Classification & diagnosis', 'Operative approach', 'Post-op & complications', 'Surgical board quiz'],
  'oral-medicine': ['Clinical presentation', 'Differential diagnosis', 'Diagnostic workup & biopsy', 'Clinical pearls', 'Self-assessment quiz'],
  'pediatric-dentistry': ['Child data & challenges', 'Extraoral & intraoral exam', 'TMJ & quadrant sequence', 'Treatment priorities', 'Clinical grand rounds quiz'],
  periodontics: ['Bone loss pathways', 'Radius of action', '1-, 2- & 3-Wall Defect Anatomy', 'Clinical pearl summary', 'Board exam quiz'],
  orthodontics: ['Diagnostic criteria', 'Cephalometric angles', 'Biomechanical treatment', 'Clinical protocol', 'Board exam quiz'],
};

const styles = `
  :root { --pd-canvas: #102563; --pd-royal: #1b3a8c; --pd-navy: #0b1f4d; --pd-panel: #162e6e; --pd-gold: #c9a24b; --pd-ivory: #faf8f3; --pd-text: #e6e8ec; }
  body.pd-shell-active { background: var(--pd-canvas); color: var(--pd-ivory); }
  #precision-dental-lecture-shell { position: relative; z-index: 200; color: var(--pd-ivory); font: 500 14px/1.4 Montserrat, system-ui, sans-serif; }
  #precision-dental-lecture-shell * { box-sizing: border-box; }
  #precision-dental-lecture-shell button, #precision-dental-lecture-shell input { font: inherit; }
  #precision-dental-lecture-shell button:focus-visible, #precision-dental-lecture-shell a:focus-visible, #precision-dental-lecture-shell input:focus-visible { outline: 2px solid var(--pd-gold); outline-offset: 3px; }
  .pd-shell-header { position: sticky; top: 0; z-index: 200; background: rgba(11,31,77,.97); border-bottom: 1px solid rgba(201,162,75,.38); box-shadow: 0 8px 24px rgba(4,14,43,.22); backdrop-filter: blur(14px); }
  .pd-shell-top { display: grid; grid-template-columns: minmax(300px,1.4fr) minmax(190px,1fr) minmax(210px,auto); align-items: center; gap: 16px; max-width: 1540px; margin: auto; padding: 12px clamp(14px,3vw,34px); }
  .pd-shell-leading { display: flex; min-width: 0; align-items: center; gap: 12px; }
  .pd-shell-links { display: flex; flex: 0 0 auto; align-items: center; gap: 6px; }
  .pd-shell-home, .pd-shell-all-lectures { min-height: 44px; display: inline-flex; align-items: center; padding: 0 10px; border: 1px solid rgba(201,162,75,.38); border-radius: 10px; color: #f5d98d; font-size: 11px; font-weight: 700; text-decoration: none; white-space: nowrap; }
  .pd-shell-home:hover, .pd-shell-all-lectures:hover { background: rgba(255,255,255,.1); border-color: var(--pd-gold); }
  .pd-shell-brand { display: flex; align-items: center; gap: 10px; min-width: 0; color: white; text-decoration: none; }
  .pd-shell-mark { width: 34px; height: 34px; display: grid; place-items: center; flex: none; border: 1px solid var(--pd-gold); border-radius: 11px; color: var(--pd-gold); font-weight: 900; }
  .pd-shell-brand-name { display: block; font-size: 13px; font-weight: 800; letter-spacing: .07em; }
  .pd-shell-arabic { display: block; color: #dfbe72; font: 700 11px/1.2 Tajawal, Montserrat, sans-serif; }
  .pd-shell-subject { display: block; overflow: hidden; color: #f5d98d; font-size: 10px; font-weight: 700; letter-spacing: .08em; text-overflow: ellipsis; text-transform: uppercase; white-space: nowrap; }
  .pd-shell-current { min-width: 0; }
  .pd-shell-position { display: block; color: #f5d98d; font-size: 11px; font-weight: 800; letter-spacing: .04em; }
  .pd-shell-title { display: block; overflow: hidden; margin-top: 2px; color: white; font-size: 13px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
  .pd-shell-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
  .pd-shell-search { width: min(250px, 24vw); min-width: 140px; height: 44px; padding: 0 12px; border: 1px solid rgba(201,162,75,.4); border-radius: 11px; background: rgba(27,58,140,.62); color: white; }
  .pd-shell-search::placeholder { color: #d3d9e8; }
  .pd-shell-theme { min-width: 44px; min-height: 44px; border: 1px solid rgba(201,162,75,.55); border-radius: 11px; background: rgba(27,58,140,.72); color: #f5d98d; cursor: pointer; font-size: 17px !important; }
  .pd-shell-roadmap { display: flex; gap: 8px; overflow-x: auto; max-width: 1540px; margin: auto; padding: 0 clamp(14px,3vw,34px) 10px; scrollbar-width: none; }
  html[data-pd-directory="true"] .pd-shell-roadmap, html[data-pd-directory="true"] .pd-shell-dock { display: none !important; }
  .pd-shell-roadmap::-webkit-scrollbar { display: none; }
  .pd-shell-step { display: inline-flex; align-items: center; gap: 7px; flex: 0 0 auto; max-width: 220px; min-height: 34px; padding: 6px 11px; border: 1px solid rgba(230,232,236,.18); border-radius: 999px; background: rgba(22,46,110,.75); color: #dce4f6; cursor: pointer; font-size: 10px !important; font-weight: 700 !important; white-space: nowrap; }
  .pd-shell-step > span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .pd-shell-step[aria-current="step"] { border-color: #1d4ed8; background: #1d4ed8; box-shadow: 0 0 0 1px rgba(29,78,216,.24); color: white; }
  .pd-shell-step-index { color: var(--pd-gold); }
  .pd-shell-search-results { position: absolute; z-index: 120; top: calc(100% - 8px); right: clamp(14px,3vw,34px); width: min(390px, calc(100vw - 28px)); max-height: 55vh; overflow-y: auto; padding: 6px; border: 1px solid rgba(201,162,75,.48); border-radius: 14px; background: #0b1f4d; box-shadow: 0 18px 45px rgba(0,0,0,.32); }
  .pd-shell-search-results[hidden] { display: none; }
  .pd-shell-search-results button { display: flex; width: 100%; gap: 10px; align-items: center; padding: 10px; border: 0; border-radius: 9px; background: transparent; color: white; cursor: pointer; text-align: left; }
  .pd-shell-search-results button:hover { background: rgba(27,58,140,.75); }
  .pd-shell-result-number { color: var(--pd-gold); font-size: 11px; font-weight: 800; white-space: nowrap; }
  .pd-shell-result-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pd-shell-dock { position: fixed; z-index: 110; right: 0; bottom: 0; left: 0; display: grid; grid-template-columns: minmax(0,1fr) minmax(180px, 1.2fr) minmax(0,1fr); align-items: center; gap: 12px; padding: 10px max(16px, env(safe-area-inset-left)) max(10px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-right)); border-top: 1px solid rgba(201,162,75,.48); background: rgba(11,31,77,.97); box-shadow: 0 -8px 28px rgba(5,14,40,.25); backdrop-filter: blur(14px); }
  .pd-shell-dock button { min-height: 44px; border: 1px solid rgba(230,232,236,.2); border-radius: 12px; background: rgba(22,46,110,.7); color: white; cursor: pointer; font-size: 12px !important; font-weight: 750 !important; }
  .pd-shell-dock button:disabled { opacity: .42; cursor: not-allowed; }
  .pd-shell-dock .pd-shell-dock-current { border-color: #1d4ed8; background: #1d4ed8; color: white; }
  .pd-shell-drawer-backdrop { position: fixed; z-index: 300; inset: 0; display: flex; align-items: flex-end; justify-content: center; padding: 18px; background: rgba(3,10,31,.66); }
  .pd-shell-drawer-backdrop[hidden] { display: none; }
  .pd-shell-drawer { width: min(960px,100%); max-height: min(78vh,800px); overflow-y: auto; padding: 22px; border: 1px solid rgba(201,162,75,.5); border-radius: 22px 22px 16px 16px; background: #102563; box-shadow: 0 22px 70px rgba(0,0,0,.4); }
  .pd-shell-drawer-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 16px; }
  .pd-shell-drawer h2, .pd-shell-drawer h3 { margin: 0; color: white; }
  .pd-shell-drawer h2 { font-size: 17px; }
  .pd-shell-drawer h3 { margin: 18px 0 9px; color: #f5d98d; font-size: 11px; text-transform: uppercase; letter-spacing: .1em; }
  .pd-shell-drawer-close { min-width: 42px; min-height: 42px; border: 1px solid rgba(230,232,236,.24); border-radius: 11px; background: transparent; color: white; cursor: pointer; }
  .pd-shell-lecture-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,210px),1fr)); gap: 9px; }
  .pd-shell-lecture { display: flex; align-items: flex-start; gap: 10px; min-height: 56px; padding: 10px; border: 1px solid rgba(230,232,236,.17); border-radius: 12px; background: rgba(22,46,110,.8); color: #edf1fa; cursor: pointer; text-align: left; }
  .pd-shell-lecture:hover:not([aria-current="page"]) { border-color: #1B3A8C; background: #1B3A8C; color: #FAF8F3; }
  .pd-shell-lecture[aria-current="page"] { border-color: #C9A24B; background: #C9A24B; color: #0B1F4D; }
  .pd-shell-lecture-number { min-width: 24px; color: var(--pd-gold); font-size: 11px; font-weight: 900; }
  .pd-shell-lecture-title { font-size: 11px; font-weight: 700; line-height: 1.4; }
  .pd-shell-unavailable { display: block; margin-top: 4px; color: #f2cf79; font-size: 9px; font-weight: 600; }
  .pd-shell-hidden { display: none !important; }
  .pd-shell-empty { color: #dce4f6; font-size: 12px; }
  body.pd-shell-active #root { padding-bottom: 96px; }
  body[data-pd-subject="endodontics"] #root { padding-bottom: 152px !important; }
  #root [role="dialog"][aria-modal="true"] { z-index: 10000 !important; }
  #root [data-pd-bento-grid]:not([data-pd-grid-layout="wide"]) { grid-template-columns: repeat(2,minmax(0,1fr)) !important; gap: clamp(12px,2vw,20px) !important; }
  #root [data-pd-bento-grid] > * { min-width: 0; border-radius: 18px; }
  html[data-pd-theme="dark"] #root > :first-child { background-color: #0B1F4D !important; color: #FAF8F3 !important; }
  #root :is(fieldset,[role="radiogroup"]) button[class*="border"][class*="rounded"], #root button[data-quiz-option] { box-sizing: border-box; min-height: 44px; padding: 12px 16px; border: 1px solid rgba(230,232,236,.14) !important; border-radius: 8px; background: #071433 !important; color: #FAF8F3 !important; transition: border-color .15s ease, box-shadow .15s ease; }
  #root :is(fieldset,[role="radiogroup"]) button[class*="border"][class*="rounded"]:hover:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([data-selected="true"]):not([class*="border-emerald"]):not([class*="border-green"]):not([class*="border-red"]):not([class*="border-rose"]), #root button[data-quiz-option]:hover:not(:disabled):not([aria-pressed="true"]):not([aria-checked="true"]):not([data-selected="true"]):not([class*="border-emerald"]):not([class*="border-green"]):not([class*="border-red"]):not([class*="border-rose"]) { border-color: #1B3A8C !important; background: #1B3A8C !important; box-shadow: 0 0 0 1px rgba(27,58,140,.28); }
  #root :is(fieldset,[role="radiogroup"]) button[class*="border"][class*="rounded"]:focus-visible, #root button[data-quiz-option]:focus-visible { outline: 2px solid #C9A24B; outline-offset: 3px; }
  #root :is(fieldset,[role="radiogroup"]) button[class*="border"][class*="rounded"]:is([aria-pressed="true"],[aria-checked="true"],[data-selected="true"]):not([class*="border-emerald"]):not([class*="border-green"]):not([class*="border-red"]):not([class*="border-rose"]), #root button[data-quiz-option]:is([aria-pressed="true"],[aria-checked="true"],[data-selected="true"]):not([class*="border-emerald"]):not([class*="border-green"]):not([class*="border-red"]):not([class*="border-rose"]) { border-color: #C9A24B !important; background: #C9A24B !important; color: #0B1F4D !important; font-weight: 700 !important; box-shadow: 0 0 0 1px rgba(201,162,75,.3) !important; }
  #root button:is([aria-pressed="true"],[aria-selected="true"],[data-selected="true"]):not(:disabled):not([class*="border-emerald"]):not([class*="border-green"]):not([class*="border-red"]):not([class*="border-rose"]) { border-color: #C9A24B !important; background: #C9A24B !important; color: #0B1F4D !important; font-weight: 700 !important; }
  #root [role="tab"][aria-selected="true"], #root button[aria-current="step"] { border-color: #C9A24B !important; background: #C9A24B !important; color: #0B1F4D !important; font-weight: 700 !important; }
  #root button:is([aria-pressed="true"],[aria-checked="true"]):is([class*="border-emerald"],[class*="border-green"]) { border-color: #34d399 !important; background: #052e25 !important; color: #d1fae5 !important; }
  #root button:is([aria-pressed="true"],[aria-checked="true"]):is([class*="border-red"],[class*="border-rose"]) { border-color: #D97757 !important; background: #2b171b !important; color: #F2B69F !important; }
  #root :is([data-callout],[role="status"],[role="note"],[class*="callout"],[class*="summary-card"],[class*="badge"]):not(button) { box-sizing: border-box; max-width: 100%; min-width: 0; height: auto; white-space: normal; overflow-wrap: anywhere; word-wrap: break-word; }
  html[data-pd-theme="light"] #root :is([class~="bg-white"],[class~="bg-gray-50"],[class~="bg-slate-50"],[class*="bg-[#FAF8F3"],[class*="bg-[#F8FAFC"]) :is([class~="text-white"],[class~="text-slate-100"],[class~="text-gray-100"]) { color: #0f172a !important; }
  html[data-pd-theme="dark"] #root :is([class~="bg-gray-100"],[class~="bg-slate-100"],[class~="bg-neutral-50"],[class~="bg-zinc-50"],[class*="bg-white/"],[class*="bg-[#F5F5F5"]) { background-color: #0B1F4D !important; color: #FAF8F3 !important; }
  html[data-pd-theme="dark"] #root :is([class*="text-[#1E293B"],[class*="text-[#1F2937"],[class*="text-[#111827"],[class*="text-zinc-900"],[class*="text-neutral-900"]) { color: #E6E8EC !important; }
  html[data-pd-theme="dark"] #root :is([class~="bg-white"],[class~="bg-gray-50"],[class~="bg-slate-50"],[class*="bg-ivory"],[class*="bg-[#FAF8F3"],[class*="bg-[#F8FAFC"],[class*="bg-[#FFFFFF"]) { background-color: #0B1F4D !important; color: #FAF8F3 !important; }
  html[data-pd-theme="dark"] #root :is([class*="from-white"],[class*="to-white"],[class*="from-slate-50"],[class*="to-slate-50"]) { background-image: linear-gradient(145deg,#0B1F4D 0%,#071433 100%) !important; }
  html[data-pd-theme="dark"] #root :is([class*="text-slate-900"],[class*="text-slate-800"],[class*="text-slate-700"],[class*="text-slate-600"],[class*="text-slate-500"],[class*="text-gray-900"],[class*="text-gray-800"],[class*="text-gray-700"],[class*="text-gray-600"],[class*="text-gray-500"],[class*="text-zinc-500"],[class*="text-neutral-500"],[class*="text-navy"],[class*="text-royal"],[class*="text-black"],[class*="text-[#0B1F4D"],[class*="text-[#1B3A8C"],[class*="text-[#334155"],[class*="text-[#475569"],[class*="text-maxblue"]) { color: #E6E8EC !important; }
  html[data-pd-theme="dark"] #root :is([class~="bg-gold"],[class~="bg-[#C9A24B"]) { background-color: #C9A24B !important; color: #0B1F4D !important; }
  html[data-pd-theme="dark"] #root :is([class~="bg-gold"],[class~="bg-[#C9A24B"]) :is([class*="text-navy"],[class*="text-royal"],[class*="text-[#0B1F4D"]) { color: #0B1F4D !important; }
  html[data-pd-theme="dark"] #root [class*="border-slate-200"], html[data-pd-theme="dark"] #root [class*="border-gray-200"], html[data-pd-theme="dark"] #root [class*="border-marble"], html[data-pd-theme="dark"] #root [class*="border-[#E6E8EC"] { border-color: rgba(230,232,236,.14) !important; }
  #root :is(button,[role="button"],[role="tab"],[role="option"]):not(:disabled):not(:hover):not(:focus-visible):not([data-pd-primary-action]):not([aria-pressed="true"]):not([aria-selected="true"]):not([aria-checked="true"]):not([aria-expanded="true"]):not([aria-current="page"]):not([aria-current="step"]):not([data-selected="true"]):not([data-state="active"]):not([data-state="open"]):not(.active):not(.is-active):not(.selected):not(.is-selected):not([class*="bg-[#C9A24B"]):not([class*="bg-gold"]) { border-color: rgba(230,232,236,.22) !important; background-color: #071433 !important; color: #FAF8F3 !important; font-size: max(13px, .8125rem) !important; opacity: 1 !important; }
  #root :is(button,[role="button"],[role="tab"],[role="option"]):is([aria-pressed="true"],[aria-selected="true"],[aria-checked="true"],[aria-expanded="true"],[aria-current="page"],[aria-current="step"],[data-selected="true"],[data-state="active"],[data-state="open"],.active,.is-active,.selected,.is-selected):not(:disabled), #root [data-pd-primary-action]:not(:disabled) { border-color: #C9A24B !important; background-color: #C9A24B !important; color: #0B1F4D !important; font-weight: 700 !important; }
  @media (max-width: 860px) {
    .pd-shell-top { grid-template-columns: minmax(0,1fr) auto; gap: 8px; padding: 9px 12px; }
    .pd-shell-leading { grid-column: 1; grid-row: 1; flex-wrap: wrap; gap: 7px; }
    .pd-shell-links { gap: 4px; }
    .pd-shell-home, .pd-shell-all-lectures { min-height: 44px; padding: 0 7px; font-size: 10px; }
    .pd-shell-brand { gap: 6px; }
    .pd-shell-mark { width: 30px; height: 30px; border-radius: 9px; }
    .pd-shell-brand-name { font-size: 10px; }
    .pd-shell-arabic { font-size: 9px; }
    .pd-shell-subject { font-size: 8px; }
    .pd-shell-current { grid-column: 1; grid-row: 2; padding-left: 2px; }
    .pd-shell-position { font-size: 10px; }
    .pd-shell-title { font-size: 11px; }
    .pd-shell-actions { grid-column: 2; grid-row: 1 / 3; align-self: stretch; flex-direction: column; justify-content: center; }
    .pd-shell-search { width: min(38vw,180px); min-width: 100px; height: 44px; font-size: 11px !important; }
    .pd-shell-theme { min-width: 44px; min-height: 44px; }
    .pd-shell-roadmap { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 4px; overflow-x: hidden; padding: 0 12px 8px; }
    .pd-shell-step { width: auto; min-width: 0; max-width: none; min-height: 30px; padding: 5px 4px; gap: 3px; font-size: 9px !important; }
    .pd-shell-dock { grid-template-columns: 1fr 1.1fr 1fr; gap: 6px; padding: 7px 8px max(8px,env(safe-area-inset-bottom)); }
    .pd-shell-dock button { min-height: 44px; padding: 5px 3px; font-size: 10px !important; }
    .pd-shell-drawer-backdrop { padding: 0; }
    .pd-shell-drawer { max-height: 82vh; padding: 18px 14px max(18px,env(safe-area-inset-bottom)); border-radius: 20px 20px 0 0; }
    .pd-shell-lecture-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 7px; }
    .pd-shell-lecture { min-height: 62px; padding: 8px; gap: 7px; }
    .pd-shell-lecture-title { font-size: 10px; }
    #root [data-pd-bento-grid]:not([data-pd-grid-layout="wide"]), #root [data-pd-bento-grid][data-pd-grid-layout="wide"] { grid-template-columns: minmax(0,1fr) !important; }
  }
  @media (prefers-reduced-motion: reduce) { #precision-dental-lecture-shell *, #precision-dental-lecture-shell *::before, #precision-dental-lecture-shell *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; } }
  :root { --pd-navy:#0B1F4D; --pd-navy-dark:#071433; --pd-royal:#1B3A8C; --pd-gold:#C9A24B; --pd-ivory:#FAF8F3; --pd-marble:#E6E8EC; --pd-border:rgba(230,232,236,.14); color-scheme:dark; }
  body.pd-shell-active { background:#0B1F4D !important; color:#FAF8F3 !important; }
  .pd-shell-top,.pd-shell-roadmap { max-width:1200px; }
  .pd-shell-mark { display:block; width:34px; height:34px; border:0; border-radius:0; object-fit:contain; }
  .pd-shell-step[aria-current="step"] { border-color:#1B3A8C; background:#1B3A8C; box-shadow:0 0 0 1px rgba(27,58,140,.28); color:#FAF8F3; }
  .pd-shell-dock { width:min(100%,1200px); right:auto; left:50%; transform:translateX(-50%); border-inline:1px solid rgba(230,232,236,.14); border-radius:14px 14px 0 0; }
  .pd-shell-dock .pd-shell-dock-current { border-color:#C9A24B; background:#C9A24B; color:#0B1F4D; font-weight:800 !important; }
  .pd-shell-lecture[aria-current="page"] { border-color:#C9A24B; background:#C9A24B; color:#0B1F4D; }
  .pd-shell-lecture:hover:not([aria-current="page"]) { border-color:#1B3A8C; background:#1B3A8C; color:#FAF8F3; }
  #root > footer { display:none !important; }
  .pd-shell-global-footer { display:grid; grid-template-columns:auto minmax(0,1fr) auto; align-items:center; gap:1.25rem 2rem; width:min(100%,1200px); margin:0 auto; padding:24px; border-top:1px solid rgba(230,232,236,.14); color:#E6E8EC; }
  .pd-shell-global-brand { display:flex; align-items:center; gap:10px; color:#FAF8F3; text-decoration:none; }
  .pd-shell-global-mark { width:40px; height:40px; flex:none; }
  .pd-shell-global-brand-copy { display:grid; gap:2px; }
  .pd-shell-global-brand-name { color:#FAF8F3; font-weight:800; letter-spacing:.08em; }
  .pd-shell-global-arabic { color:#C9A24B; font-family:Tajawal,sans-serif; font-size:1.1rem; font-weight:700; }
  .pd-shell-global-tagline,.pd-shell-global-disclaimer { margin:0; color:#E6E8EC; font-size:.75rem; line-height:1.6; }
  .pd-shell-global-links { display:flex; flex-wrap:wrap; gap:1rem; }
  .pd-shell-global-links a { color:#C9A24B; font-size:.78rem; }
  #root :is(.lab-card,[data-lab-card]) { background:#0B1F4D !important; border:1px solid rgba(230,232,236,.14) !important; }
  #root :is(button,[role="button"])[aria-label^="Switch to" i][aria-label*="mode" i], #root :is(button,[role="button"])[aria-label*="theme" i], #root [data-theme-toggle], #root [data-pd-theme-toggle] { display:none !important; }
  #root :is(.lab-card-body,[data-lab-card-body]) { grid-template-columns:minmax(0,1.65fr) minmax(320px,1fr); }
  #root :is([data-lab-stage],.sandbox-stage,.model-viewer-box,.diagram-canvas-box,[data-pd-viewport],[data-viewport],[data-canvas-viewport]) { min-height:400px; background:radial-gradient(circle at 50% 42%,#162F6B 0%,#09183B 72%,#061029 100%) !important; border:1px solid rgba(230,232,236,.14); border-radius:12px; }
  #root canvas { display:block; min-height:400px; background:transparent !important; border:0; border-radius:0; }
  #root :is(.pdf-source-btn,.lecture-source-footer,[data-role="source-citation"],[data-role="pdf-download"]) { display:none !important; }
  @media (max-width:900px) { #root :is(.lab-card-body,[data-lab-card-body]) { grid-template-columns:1fr; } .pd-shell-global-footer { grid-template-columns:1fr; } }
`;

function safeStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Theme controls continue to work when storage is disabled.
  }
}

function ensureLegacyStyles(ownerDocument) {
  if (!currentConfig?.hideSelectors?.length) return;
  let style = ownerDocument.getElementById(LEGACY_STYLE_ID);
  if (!style) {
    style = ownerDocument.createElement('style');
    style.id = LEGACY_STYLE_ID;
    ownerDocument.head?.append(style);
  }
  style.textContent = `${currentConfig.hideSelectors.map(selector => `body.pd-shell-active ${selector}`).join(',\n')} { display: none !important; }`;
}

function synchronizeEmbeddedFrame(frame, theme) {
  try {
    const frameDocument = frame.contentDocument;
    if (!frameDocument) return null;
    if (!frameDocument.getElementById(STYLE_ID)) {
      const style = frameDocument.createElement('style');
      style.id = STYLE_ID;
      style.textContent = styles;
      frameDocument.head?.append(style);
    }
    frameDocument.body?.classList.add('pd-shell-active');
    ensureLegacyStyles(frameDocument);
    frameDocument.documentElement.classList.toggle('dark', theme === 'dark');
    frameDocument.documentElement.dataset.pdTheme = theme;
    const FrameCustomEvent = frameDocument.defaultView?.CustomEvent ?? CustomEvent;
    frameDocument.defaultView?.dispatchEvent(new FrameCustomEvent('precision-dental:shell-theme-change', { detail: { theme } }));
    return frameDocument;
  } catch {
    return null;
  }
}

function applyTheme() {
  document.documentElement.dataset.pdTheme = 'dark';
  document.documentElement.classList.add('dark');
  for (const frame of document.querySelectorAll('iframe')) {
    synchronizeEmbeddedFrame(frame, 'dark');
  }
  window.dispatchEvent(new CustomEvent('precision-dental:shell-theme-change', { detail: { theme: 'dark' } }));
}

function ensureBrandFonts(ownerDocument) {
  if (!ownerDocument.querySelector('link[rel="stylesheet"][href*="fonts.googleapis.com/css2"][href*="Tajawal"]')) {
    const fontStylesheet = ownerDocument.createElement('link');
    fontStylesheet.rel = 'stylesheet';
    fontStylesheet.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@700&display=swap';
    ownerDocument.head.append(fontStylesheet);
  }
}

function getSiteRootPrefix(ownerDocument) {
  const stylesheetHref = ownerDocument.querySelector('link[href$="student-ui-standards.css"]')?.getAttribute('href');
  return stylesheetHref?.replace(/student-ui-standards\.css(?:[?#].*)?$/, '') || '../';
}

function dispatchNavigation(item, type = 'lecture') {
  const id = item.target ?? item.id;
  window.dispatchEvent(new CustomEvent(NAVIGATION_EVENT, { detail: { id, type, number: item.number } }));
}

function closeDrawer() {
  const backdrop = document.querySelector('[data-pd-drawer]');
  if (backdrop) backdrop.hidden = true;
  document.querySelector('[data-pd-open-drawer]')?.setAttribute('aria-expanded', 'false');
}

function createItemButton(item, currentKey, type = 'lecture') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pd-shell-lecture';
  button.dataset.pdLectureNumber = String(item.number);
  button.dataset.pdLectureId = String(item.target ?? item.id);
  if (item.id === currentKey) button.setAttribute('aria-current', 'page');
  const number = document.createElement('span');
  number.className = 'pd-shell-lecture-number';
  number.textContent = type === 'lecture' ? item.displayNumber ?? String(item.number).padStart(2, '0') : '✦';
  const label = document.createElement('span');
  label.className = 'pd-shell-lecture-title';
  label.textContent = item.title;
  if (item.unavailable) {
    const note = document.createElement('span');
    note.className = 'pd-shell-unavailable';
    note.textContent = 'Content in preparation';
    label.append(note);
  }
  button.append(number, label);
  button.addEventListener('click', () => {
    dispatchNavigation(item, type);
    closeDrawer();
  });
  return button;
}

function renderLectureList(container, items, currentKey, query = '') {
  container.replaceChildren();
  const normalized = query.trim().toLocaleLowerCase();
  const matches = items.filter(item => !normalized || `${item.displayNumber ?? item.number} ${item.title}`.toLocaleLowerCase().includes(normalized));
  if (matches.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'pd-shell-empty';
    empty.textContent = 'No matching lectures. Try another search.';
    container.append(empty);
    return;
  }
  for (const item of matches) container.append(createItemButton(item, currentKey));
}

function collectRoadmapTargets() {
  const root = document.getElementById('root');
  if (!root) return [];
  const documents = [document];
  for (const frame of document.querySelectorAll('iframe')) {
    try {
      if (frame.contentDocument) documents.push(frame.contentDocument);
    } catch {
      // Cross-origin lecture frames cannot expose their headings.
    }
  }
  const headings = documents.flatMap(owner => [...owner.querySelectorAll('#root main h2, #root main h3')])
    .filter(heading => heading.textContent?.trim() && !heading.closest('[hidden]'));
  const targets = [];
  const seen = new Set();
  for (const heading of headings) {
    const text = heading.textContent.trim().replace(/\s+/g, ' ');
    if (!text || seen.has(text.toLocaleLowerCase())) continue;
    seen.add(text.toLocaleLowerCase());
    targets.push({ text, element: heading });
    if (targets.length === 5) break;
  }
  return targets;
}

function refreshRoadmap() {
  if (!currentConfig) return;
  const container = document.querySelector('[data-pd-roadmap]');
  if (!container) return;
  const targets = collectRoadmapTargets();
  const fallback = ROADMAP_STEPS[currentConfig.subjectKey] ?? ['Clinical overview', 'Anatomy & classification', 'Clinical workflow', 'Clinical pearls', 'Self-check'];
  const entries = targets.slice(0, 5);
  while (entries.length < 5) entries.push({ text: fallback[entries.length], element: null });
  const unchanged = entries.length === previousRoadmapEntries.length
    && entries.every((entry, index) => entry.text === previousRoadmapEntries[index].text && entry.element === previousRoadmapEntries[index].element);
  if (unchanged) return;
  roadmapObservers.forEach(observer => observer.disconnect());
  roadmapObservers = [];
  previousRoadmapEntries = entries;
  container.replaceChildren();
  entries.forEach((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pd-shell-step';
    button.dataset.pdStep = String(index);
    button.setAttribute('aria-current', index === 0 ? 'step' : 'false');
    const number = document.createElement('span');
    number.className = 'pd-shell-step-index';
    number.textContent = `0${index + 1}`;
    const label = document.createElement('span');
    label.textContent = entry.text;
    button.append(number, label);
    button.addEventListener('click', () => {
      if (entry.element) entry.element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else document.querySelector('#root main')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveRoadmapStep(index);
    });
    container.append(button);
  });
  const targetsByWindow = new Map();
  for (const target of entries) {
    if (!target.element) continue;
    const view = target.element.ownerDocument.defaultView;
    if (!view?.IntersectionObserver) continue;
    if (!targetsByWindow.has(view)) targetsByWindow.set(view, []);
    targetsByWindow.get(view).push(target);
  }
  for (const [view, viewTargets] of targetsByWindow) {
    const observer = new view.IntersectionObserver(intersections => {
      const visible = intersections.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      const index = entries.findIndex(target => target.element === visible.target);
      if (index >= 0) setActiveRoadmapStep(index);
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
    viewTargets.forEach(target => observer.observe(target.element));
    roadmapObservers.push(observer);
  }
}

function hideLegacyUi() {
  if (!currentConfig) return;
  const labelReplacements = {
    'crown-and-bridge': [[/3D Interactive Lab/gi, 'Clinical topic explorer'], [/3D.{0,20}Sandbox(?:es)?/gi, '3D Clinical Models'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Clinical case labs'], [/Interactive 3D\s*&\s*2D educational models/gi, 'Clinical visual guides and case assessments'], [/Clinical Knowledge Check/gi, 'Clinical Board Quiz']],
    prosthodontics: [[/3D Interactive Lab/gi, 'Anatomical Landmark & Stress Explorer'], [/3D.{0,20}Sandbox(?:es)?/gi, 'Implant & Overdenture Protocol'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Occlusion & Jaw Relation Guide'], [/3D\s*&\s*2D Lab/gi, 'Anatomical Landmark & Stress Explorer'], [/3D\s*&\s*2D Interactive Visuals/gi, 'Clinical Anatomy & Biomechanics Guide'], [/Interactive 3D\s*&\s*2D Simulation Studio/gi, 'Clinical Anatomy & Biomechanics'], [/Clinical Knowledge Check/gi, 'Clinical Self-Check']],
    endodontics: [[/3D Interactive Simulation Stage/gi, 'Root Canal Anatomy & Working Length'], [/2D Interactive Studio/gi, 'Rotary & Hand File Protocol'], [/3D.{0,20}Sandbox(?:es)?/gi, 'Obturation Technique'], [/\b3D Model\b/gi, 'Root Canal Anatomy & Working Length'], [/\b2D Studios?\b/gi, 'Rotary & Hand File Protocol'], [/\b3D Labs\b/gi, 'Root Canal Anatomy & Working Length'], [/\bCases\s*&\s*Quiz\b/gi, 'Clinical Case Assessment'], [/Clinical Case Simulator/gi, 'Clinical Case Quiz']],
    'oral-surgery': [[/Spatial Anatomical Simulation/gi, 'Anatomical Fracture & Flap Model'], [/3D.{0,20}Sandbox(?:es)?/gi, 'Radiographic & Pathology Guide'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Surgical Procedure Steps'], [/Clinical Case Quiz/gi, 'Surgical Board Quiz']],
    'oral-medicine': [[/3D.{0,20}Anatomy.{0,20}Sandbox(?:es)?/gi, 'Clinical Lesion & Differential Classifier'], [/3D.{0,20}Sandbox(?:es)?/gi, 'Cranial Nerve & Lymph Node Exam'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Diagnostic Biopsy & Lab Guide'], [/Self-Assessment Quiz/gi, 'Clinical Case Check']],
    periodontics: [
      [/UNIVERSITY OF BAGHDAD\s*•\s*DEPARTMENT OF PERIODONTOLOGY/gi, ''],
      [/University of Baghdad\s*•\s*Dept(?:artment)?\s+of\s+Periodontics/gi, ''],
      [/PROF\.?\s*DR\.?\s*MAHA SHUKRI\s*•\s*5TH STAGE/gi, ''],
      [/Done By Dr\.?\s*Alaa Omran\s*\(\d+(?:st|nd|rd|th) Class\)/gi, '5th-Year Curriculum'],
      [/Official University of Baghdad Board-Level Questions covering Dr\.?\s*Maha Shukri[’']s Lecture Notes\.?/gi, 'Clinical self-assessment questions on furcation anatomy and diagnosis.'],
      [/According to (?:Prof\.?\s*)?Dr\.?\s+Maha Shukri[’']s\s+(?:guidelines?|lecture)/gi, 'Based on current clinical guidance'],
      [/د\.?\s*مها\s*شكري(?:\s*\(Dr\.?\s*Maha Shukri\))?/gi, ''],
      [/Interactive 2D\s*&\s*3D Visualizers?/gi, 'Clinical Case & Diagnostic Labs'],
      [/\b(?:01\.?\s*)?Interactive 3D Clinical Studio\b/gi, 'Clinical Anatomy & Periodontal Models'],
      [/\bInteractive 3D Tissue Cross-Section\b/gi, 'Clinical Anatomy & Periodontal Models'],
      [/\bInteractive 3D.{0,18}Defect Simulator\b/gi, 'Clinical Anatomy & Periodontal Models'],
      [/\bInteractive 3D Tissue Anatomy(?:\s*&\s*Destruction)? Lab\b/gi, 'Clinical Anatomy & Periodontal Models'],
      [/\b(?:01\.?\s*)?Interactive Visuali[sz]ations?\s*&\s*(?:Clinical Labs?|Demos)(?:\s*\[\d+\])?/gi, 'Clinical Case & Diagnostic Labs'],
      [/\b(?:01\.?\s*)?Interactive Clinical Labs?\b/gi, 'Clinical Case & Diagnostic Labs'],
      [/\bInteractive Clinical Visuali[sz]ations?\s*&\s*Demos\b/gi, 'Clinical Case & Diagnostic Labs'],
      [/\bInteractive Visual\s*&\s*Demos\b/gi, 'Clinical Case & Diagnostic Labs'],
      [/\b(?:02\.?\s*)?Interactive Visuals?,?\s*Calculators?\s*&\s*Assessments?\b/gi, 'Clinical Case & Diagnostic Labs'],
      [/\b(?:2D|3D)\s+Models?\b/gi, 'CLINICAL MODEL'],
      [/\b(?:2D|3D)\s+(?:Interactive\s+)?Labs?\b/gi, 'CLINICAL LAB'],
      [/\b(?:3D\s+)?Structural Guide(?:\s*&\s*Anatomical Summary)?\b/gi, 'Structural Guide & Anatomical Summary'],
      [/Interactive 3D Guide/gi, 'Structural Guide & Anatomical Summary'],
      [/Furcation Mastery Examination|Medically Compromised Periodontal Mastery Quiz|Interactive Knowledge Check|Clinical Knowledge Check|Knowledge Check(?: Quiz)?|(?:Mastery|Board) (?:Quiz|Examination)|Self-Assessment:\s*[^\n]*/gi, 'Clinical Concept Check'],
      [/According to (?:Prof\.?\s*)?Dr\.?\s+Maha Shukri(?:['’]s)?\s+(?:guidelines?|lecture)/gi, 'Based on current clinical guidance'],
      [/Dr\.?\s+Alaa Omran/gi, ''],
      [/Surgical Flap Procedure/gi, 'Surgical Flap Procedure'],
    ],
    'pediatric-dentistry': [[/3D.{0,20}Sandbox(?:es)?/gi, 'Trauma Management Protocol'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Pediatric Clinical Examination'], [/Clinical Case Simulator/gi, 'Clinical Grand Rounds Quiz'], [/Local Anesthesia Calculator/gi, 'Weight-Based Sedation & LA Calculator']],
    orthodontics: [[/3D Virtual Lab/gi, 'Biomechanical Force Simulator'], [/3D.{0,20}Sandbox(?:es)?/gi, 'Biomechanical Force Simulator'], [/2D.{0,20}Sandbox(?:es)?/gi, 'Cephalometric Tracing & Landmark Explorer'], [/Orthopantomogram.{0,20}Lab/gi, 'Radiographic & OPG Analysis'], [/Clinical Case Simulator/gi, 'Clinical Case Assessment']],
  }[currentConfig.subjectKey] ?? [];

  const normalizeCopy = value => {
    let text = value;
    for (const [pattern, replacement] of labelReplacements) text = text.replace(pattern, replacement);
    if (currentConfig.subjectKey === 'periodontics') {
      const activeLecture = currentConfig.lectures.find(lecture =>
        lecture.id === currentActiveKey || `#lecture-${lecture.number}` === window.location.hash
      );
      const lectureNumber = activeLecture?.number;
      if (lectureNumber) {
        text = text.replace(/\bLecture\s+\d+\s+of\s+8\b/gi, `Lecture ${String(lectureNumber).padStart(2, '0')} of 23`);
      }
    }
    return text
      .replace(/\b3D\s+Clinical\s+Models\b/gi, 'Clinical topics & cases')
      .replace(/\b3D\s+models?\b/gi, 'Clinical topics & cases')
      .replace(/\bpp\.\s*\d+(?:\s*[–—-]\s*\d+)?\b/gi, '')
      .replace(/\bPDF\s+Page\s+\d+\s+states?:\s*/gi, '')
      .replace(/\bPage\s+\d+\s+(?:explicitly\s+)?states?:\s*/gi, '')
      .replace(/\b(?:Lecture\s+(?:Part\s+(?:I|II)|\d+)[, ]+)?pages?\s+\d+(?:\s*(?:[-–&]|and)\s*\d+)?\s*:\s*/gi, '')
      .replace(/\b(?:Lecture\s+)?Source\s+Materials?\b/gi, 'Clinical case studies & core references')
      .replace(/\b(?:2D|3D(?!-Master))\s+Interactive\s+(?:Sandbox|Lab)\s+(\d+(?:\.\d+)?)\b/gi, (_, number) => `LAB ${number} • CLINICAL TOPIC EXPLORER`)
      .replace(/\b(?:2D|3D(?!-Master))\s+(?:Interactive\s+)?(?:Sandboxes?|Labs?|Models?|Studios?|Visualizers?|Simulators?)\b/gi, 'Clinical case labs')
      .replace(/\bInteractive\s+Sandboxes?\b/gi, 'Clinical case labs')
      .replace(/\bSandboxes?\b/gi, 'Clinical case labs')
      .replace(/\b(?:2D|3D(?!-Master))\b/gi, '')
      .replace(/\bLecture\s+([1-9])(?=\b)/gi, 'Lecture 0$1')
      .replace(/\b(?:(?:Assist(?:ant)?\.?\s+)?(?:Prof(?:essor)?\.?\s+)?)Dr\.?\s+[A-Z][A-Za-z'.-]*(?:\s+[A-Z][A-Za-z'.-]*){0,6}\s*(?:[·,|–—-]\s*)?/g, '')
      .replace(/\b(?:Lecturer|Instructor)\s*:\s*/gi, '')
      .replace(/[ \t]{2,}/g, ' ');
  };

  const normalizeLabels = root => {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest(`#${SHELL_ID},script,style,pre,code,textarea`)) continue;
      const text = normalizeCopy(node.nodeValue);
      if (text !== node.nodeValue) node.nodeValue = text;
    }
    root.querySelectorAll('[aria-label],[title],[placeholder],[alt]').forEach(element => {
      if (element.closest(`#${SHELL_ID}`)) return;
      for (const attribute of ['aria-label', 'title', 'placeholder', 'alt']) {
        const value = element.getAttribute(attribute);
        if (value === null) continue;
        const text = normalizeCopy(value).trim();
        if (text !== value) element.setAttribute(attribute, text);
      }
    });
  };

  const normalizePeriodonticsSectionSubtitles = root => {
    if (!root || currentConfig.subjectKey !== 'periodontics') return;
    const descriptions = new Map([
      ['clinical anatomy & periodontal models', 'Examine periodontal tissues, defect morphologies, surgical techniques, and peri-implant structures.'],
      ['clinical case & diagnostic labs', 'Explore staging and grading builders, diagnostic matrices, risk calculators, and clinical scenarios.'],
    ]);
    root.querySelectorAll('h2,h3,h4').forEach(heading => {
      const key = heading.textContent.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
      const description = descriptions.get(key);
      if (!description || heading.nextElementSibling?.hasAttribute('data-pd-section-subtitle')) return;
      const subtitle = root.ownerDocument.createElement('p');
      subtitle.className = 'pd-periodontics-section-subtitle';
      subtitle.dataset.pdSectionSubtitle = key;
      subtitle.textContent = description;
      heading.insertAdjacentElement('afterend', subtitle);
    });
  };

  const hideSourceControls = root => {
    root.querySelectorAll('[data-lecturer],[data-lecturer-name],[class~="lecturer"],[class~="instructor"],[class~="faculty-name"]').forEach(element => {
      element.classList.add('pd-shell-hidden');
    });
    const lecturerCredit = /^(?:(?:assist(?:ant)?\.?\s+)?(?:prof(?:essor)?\.?\s+)?dr\.?|(?:assist(?:ant)?\.?\s+)?prof(?:essor)?\.?|lecturer(?:\s+name)?|instructor)\b/i;
    root.querySelectorAll('p,small,span,li').forEach(element => {
      const text = element.textContent.trim();
      if (text.length > 240 || !lecturerCredit.test(text)) return;
      element.classList.add('pd-shell-hidden');
    });
    root.querySelectorAll('a,button,[role="button"]').forEach(element => {
      if (element.closest(`#${SHELL_ID}`)) return;
      const href = element.getAttribute('href') ?? '';
      const label = `${element.textContent} ${element.getAttribute('aria-label') ?? ''} ${element.getAttribute('title') ?? ''}`;
      const pdfIcon = !element.textContent.trim() && Boolean(element.querySelector('svg')) && /\bpdf\b/i.test(label);
      if (/\.pdf(?:$|[?#])/i.test(href) || /(?:source|view|download|open)\s+(?:lecture\s+)?pdf\b|\bpdf\s+(?:source|download|icon)\b|mark\s+as\s+studied|open\s+progress\s+dashboard/i.test(label) || pdfIcon || (currentConfig.subjectKey === 'periodontics' && /take\s+ward\s+quiz/i.test(label))) {
        element.classList.add('pd-shell-hidden');
      }
    });
    root.querySelectorAll('p,small,div,span,footer,[class*="lecture-source" i],[class*="source-material" i],[class*="citation" i],[data-role="source-citation"],.lecture-source-footer').forEach(element => {
      if (/^(?:source\s*:\s*|lecture\s+source\s+material\b|source\s+material\b)/i.test(element.textContent.trim())) {
        element.classList.add('pd-shell-hidden');
      }
    });
    if (currentConfig.subjectKey === 'periodontics') {
      root.querySelectorAll('[data-role="educational-scope"],[class*="educational-scope" i],[class*="references-limitations" i]').forEach(element => {
        element.classList.add('pd-shell-hidden');
      });
      root.querySelectorAll('h2,h3,h4').forEach(heading => {
        if (!/^(?:educational scope notice|source\s*&\s*references|references\s*&\s*educational limitations)$/i.test(heading.textContent.trim())) return;
        const card = heading.closest('aside,article') ?? heading.parentElement;
        if (card && !card.closest(`#${SHELL_ID}`)) card.classList.add('pd-shell-hidden');
      });
    }
    root.querySelectorAll('footer').forEach(element => {
      if (element.closest(`#${SHELL_ID},.pd-shell-global-footer,[role="dialog"]`) || element.querySelector('button')) return;
      element.classList.add('pd-shell-hidden');
    });
  };

  const normalizeBentoGrids = root => {
    if (!root) return;
    root.querySelectorAll('[class~="grid"]').forEach(grid => {
      if (grid.closest('nav,[role="tablist"],[role="navigation"]')) return;
      const children = [...grid.children];
      if (children.length < 2) return;
      const containsOnlyCards = children.every(child => child.matches('article,section,[class*="card"],[class*="rounded"],[class*="border"],[class*="bg-"]'));
      if (containsOnlyCards) {
        grid.dataset.pdBentoGrid = '';
        if ([...grid.classList].some(className => className.endsWith('grid-cols-12'))) grid.dataset.pdGridLayout = 'wide';
      }
    });
  };

  for (const selector of currentConfig.hideSelectors ?? []) {
    document.querySelectorAll(selector).forEach(element => element.classList.add('pd-shell-hidden'));
  }
  hideSourceControls(document);
  normalizeLabels(document.body);
  normalizePeriodonticsSectionSubtitles(document.body);
  normalizeBentoGrids(document.getElementById('root'));

  for (const frame of document.querySelectorAll('iframe')) {
    const frameDocument = synchronizeEmbeddedFrame(frame, document.documentElement.dataset.pdTheme ?? 'dark');
    if (frameDocument) {
      for (const selector of currentConfig.hideSelectors ?? []) {
        frameDocument.querySelectorAll(selector).forEach(element => element.classList.add('pd-shell-hidden'));
      }
      hideSourceControls(frameDocument);
      normalizeLabels(frameDocument.body);
      normalizeBentoGrids(frameDocument.getElementById('root') ?? frameDocument.body);
    }
  }
}

function observeEmbeddedDocument(frameDocument) {
  const frameRoot = frameDocument.getElementById('root') ?? frameDocument.body;
  const Observer = frameDocument.defaultView?.MutationObserver;
  if (!frameRoot || !Observer) return;
  const observer = new Observer(() => {
    hideLegacyUi();
    window.clearTimeout(roadmapTimer);
    roadmapTimer = window.setTimeout(refreshRoadmap, 120);
  });
  observer.observe(frameRoot, { childList: true, subtree: true });
  embeddedObservers.push(observer);
}

function setActiveRoadmapStep(index) {
  document.querySelectorAll('[data-pd-step]').forEach((button, stepIndex) => {
    button.setAttribute('aria-current', stepIndex === index ? 'step' : 'false');
  });
}

export function mountLectureShell(config) {
  if (!config || !Array.isArray(config.lectures)) return () => {};
  currentConfig = { tools: [], ...config };
  const siteRootPrefix = getSiteRootPrefix(document);
  const siteHomeHref = `${siteRootPrefix}index.html`;
  const previous = document.getElementById(SHELL_ID);
  previous?.remove();
  document.body.classList.add('pd-shell-active');
  document.body.dataset.pdSubject = config.subjectKey;
  ensureBrandFonts(document);
  hideLegacyUi();

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = styles;
    document.head.append(style);
  }
  ensureLegacyStyles(document);

  applyTheme();

  const shell = document.createElement('div');
  shell.id = SHELL_ID;
  shell.innerHTML = `
    <header class="pd-shell-header">
      <div class="pd-shell-top">
        <div class="pd-shell-leading">
          <div class="pd-shell-links">
            <a class="pd-shell-home" href="${config.allSubjectsHref || siteHomeHref}">← All Subjects</a>
            <a class="pd-shell-all-lectures" data-pd-all-lectures>All Lectures</a>
          </div>
          <a class="pd-shell-brand" href="${config.allSubjectsHref || siteHomeHref}" aria-label="Precision Dental home">
            <svg class="pd-shell-mark" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M27 22C20 22 15 29 15 39c0 12 7 22 10 36 2 8 6 12 10 12s7-7 10-16c2-6 8-6 10 0 3 9 6 16 10 16s8-4 10-12c3-14 10-24 10-36 0-10-6-17-14-17s-14 4-21 4-15-4-23-4Z" fill="#0B1F4D" stroke="#C9A24B" stroke-width="4.5" stroke-linejoin="round"/><path d="M30 29c-6 0-9 5-9 12 0 9 6 18 8 30 1.5 6 4 9 6 9s4-6 7-13c2.5-7 13.5-7 16 0 2.5 7 4.5 13 7 13s4.5-3 6-9c2-12 8-21 8-30 0-7-4-12-9-12-7 0-13 4-20 4s-14-4-20-4Z" fill="#1B3A8C"/><path d="M12 63c16 2 40-8 60-35l-8-3 20-10-4 22-5-6C55 58 29 72 12 63Z" fill="#C9A24B" stroke="#C9A24B" stroke-width="2.4" stroke-linejoin="round"/><circle cx="88" cy="12" r="5" fill="#C9A24B"/></svg>
            <span><span class="pd-shell-brand-name">PRECISION DENTAL</span><span class="pd-shell-arabic" lang="ar" dir="rtl">دقة الأسنان</span></span>
          </a>
        </div>
        <div class="pd-shell-current" aria-live="polite"><span class="pd-shell-position" data-pd-position></span><span class="pd-shell-title" data-pd-title></span></div>
        <div class="pd-shell-actions"><input class="pd-shell-search" data-pd-search type="search" autocomplete="off" placeholder="Search ${config.subject} lectures…" aria-label="Search ${config.subject} lectures"></div>
      </div>
      <nav class="pd-shell-roadmap" data-pd-roadmap aria-label="Lecture progress roadmap"></nav>
      <div class="pd-shell-search-results" data-pd-search-results role="group" aria-label="Matching lectures" hidden></div>
    </header>
    <nav class="pd-shell-dock" aria-label="Lecture navigation">
      <button type="button" data-pd-prev>← Previous Lecture</button>
      <button type="button" class="pd-shell-dock-current" data-pd-open-drawer aria-expanded="false"></button>
      <button type="button" data-pd-next>Next Lecture →</button>
    </nav>
    <div class="pd-shell-drawer-backdrop" data-pd-drawer hidden>
      <section class="pd-shell-drawer" role="dialog" aria-modal="true" aria-labelledby="pd-shell-drawer-title">
        <div class="pd-shell-drawer-head"><h2 id="pd-shell-drawer-title">${config.subject} lectures</h2><button class="pd-shell-drawer-close" data-pd-close-drawer type="button" aria-label="Close lecture menu">✕</button></div>
        <input class="pd-shell-search" data-pd-drawer-search type="search" autocomplete="off" placeholder="Filter lectures…" aria-label="Filter lectures">
        <div class="pd-shell-lecture-grid" data-pd-lecture-grid></div>
        <div data-pd-tools-section ${currentConfig.tools.length ? '' : 'hidden'}><h3>Clinical tools</h3><div class="pd-shell-lecture-grid" data-pd-tool-grid></div></div>
      </section>
    </div>`;
  document.body.prepend(shell);
  document.querySelector('[data-pd-runtime-footer]')?.remove();
  const globalFooter = document.createElement('footer');
  globalFooter.className = 'pd-shell-global-footer';
  globalFooter.innerHTML = `<a class="pd-shell-global-brand" href="${config.allSubjectsHref || siteHomeHref}"><svg class="pd-shell-global-mark" viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M27 22C20 22 15 29 15 39c0 12 7 22 10 36 2 8 6 12 10 12s7-7 10-16c2-6 8-6 10 0 3 9 6 16 10 16s8-4 10-12c3-14 10-24 10-36 0-10-6-17-14-17s-14 4-21 4-15-4-23-4Z" fill="#0B1F4D" stroke="#C9A24B" stroke-width="4.5" stroke-linejoin="round"/><path d="M30 29c-6 0-9 5-9 12 0 9 6 18 8 30 1.5 6 4 9 6 9s4-6 7-13c2.5-7 13.5-7 16 0 2.5 7 4.5 13 7 13s4.5-3 6-9c2-12 8-21 8-30 0-7-4-12-9-12-7 0-13 4-20 4s-14-4-20-4Z" fill="#1B3A8C"/><path d="M12 63c16 2 40-8 60-35l-8-3 20-10-4 22-5-6C55 58 29 72 12 63Z" fill="#C9A24B" stroke="#C9A24B" stroke-width="2.4" stroke-linejoin="round"/><circle cx="88" cy="12" r="5" fill="#C9A24B"/></svg><span class="pd-shell-global-brand-copy"><span class="pd-shell-global-brand-name">PRECISION DENTAL</span><span class="pd-shell-global-arabic" lang="ar" dir="rtl">دقة الأسنان</span></span></a><p class="pd-shell-global-disclaimer">For educational purposes only. Clinical decisions require professional assessment and current clinical guidance.</p><nav class="pd-shell-global-links" aria-label="Footer"><a href="${config.allSubjectsHref || siteHomeHref}">Home</a><a href="${config.feedbackHref || `${siteHomeHref}#feedback`}">Feedback &amp; contact</a></nav><p class="pd-shell-global-tagline">Precision Dental — 5th-Year Curriculum • ${config.subject} (${config.count ?? config.lectures.length} Lectures)</p>`;
  document.body.append(globalFooter);
  const allLecturesLink = shell.querySelector('[data-pd-all-lectures]');
  allLecturesLink.href = `${window.location.pathname}${window.location.search}`;

  const search = shell.querySelector('[data-pd-search]');
  const searchResults = shell.querySelector('[data-pd-search-results]');
  const drawer = shell.querySelector('[data-pd-drawer]');
  const lectureGrid = shell.querySelector('[data-pd-lecture-grid]');
  const toolGrid = shell.querySelector('[data-pd-tool-grid]');
  const drawerSearch = shell.querySelector('[data-pd-drawer-search]');

  const refreshLists = query => {
    renderLectureList(lectureGrid, currentConfig.lectures, currentActiveKey, query);
    if (toolGrid) {
      toolGrid.replaceChildren();
      for (const tool of currentConfig.tools) toolGrid.append(createItemButton(tool, currentActiveKey, 'tool'));
    }
  };
  const openDrawer = () => {
    drawer.hidden = false;
    shell.querySelector('[data-pd-open-drawer]').setAttribute('aria-expanded', 'true');
    drawerSearch.value = '';
    refreshLists('');
    shell.querySelector('[data-pd-close-drawer]').focus();
  };
  const updateNeighbors = () => {
    const index = currentConfig.lectures.findIndex(item => item.id === currentActiveKey);
    const previous = shell.querySelector('[data-pd-prev]');
    const next = shell.querySelector('[data-pd-next]');
    previous.disabled = index <= 0;
    next.disabled = index < 0 || index >= currentConfig.lectures.length - 1;
  };

  shell.querySelector('[data-pd-open-drawer]').addEventListener('click', openDrawer);
  shell.querySelector('[data-pd-close-drawer]').addEventListener('click', closeDrawer);
  drawer.addEventListener('click', event => { if (event.target === drawer) closeDrawer(); });
  shell.querySelector('[data-pd-prev]').addEventListener('click', () => {
    const index = currentConfig.lectures.findIndex(item => item.id === currentActiveKey);
    if (index > 0) dispatchNavigation(currentConfig.lectures[index - 1]);
  });
  shell.querySelector('[data-pd-next]').addEventListener('click', () => {
    const index = currentConfig.lectures.findIndex(item => item.id === currentActiveKey);
    if (index >= 0 && index < currentConfig.lectures.length - 1) dispatchNavigation(currentConfig.lectures[index + 1]);
  });
  search.addEventListener('input', () => {
    const query = search.value.trim();
    renderLectureList(searchResults, currentConfig.lectures, currentActiveKey, query);
    searchResults.hidden = query.length === 0;
  });
  search.addEventListener('focus', () => {
    if (search.value.trim()) search.dispatchEvent(new Event('input'));
  });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape') { searchResults.hidden = true; search.blur(); }
  });
  drawerSearch.addEventListener('input', () => refreshLists(drawerSearch.value));
  shell.addEventListener('keydown', event => { if (event.key === 'Escape' && !drawer.hidden) closeDrawer(); });

  currentActiveKey = currentConfig.activeId ?? null;
  updateLectureShell(currentActiveKey, currentConfig.activeTitle);
  refreshRoadmap();
  const content = document.body;
  const handleFrameLoad = event => {
    if (event.target instanceof HTMLIFrameElement) {
      applyTheme(document.documentElement.dataset.pdTheme ?? 'dark');
      hideLegacyUi();
      refreshRoadmap();
      try {
        const frameDocument = event.target.contentDocument;
        if (frameDocument) observeEmbeddedDocument(frameDocument);
      } catch {
        // Cross-origin lecture frames cannot expose a document observer.
      }
    }
  };
  document.addEventListener('load', handleFrameLoad, true);
  if (content) {
    contentObserver = new MutationObserver(() => {
      hideLegacyUi();
      window.clearTimeout(roadmapTimer);
      roadmapTimer = window.setTimeout(refreshRoadmap, 120);
    });
    contentObserver.observe(content, { characterData: true, childList: true, subtree: true });
  }

  return () => {
    roadmapObservers.forEach(observer => observer.disconnect());
    roadmapObservers = [];
    embeddedObservers.forEach(observer => observer.disconnect());
    embeddedObservers = [];
    previousRoadmapEntries = [];
    contentObserver?.disconnect();
    window.clearTimeout(roadmapTimer);
    document.removeEventListener('load', handleFrameLoad, true);
    shell.remove();
    globalFooter.remove();
    document.body.classList.remove('pd-shell-active');
    delete document.body.dataset.pdSubject;
    document.documentElement.classList.remove('dark');
    delete document.documentElement.dataset.pdTheme;
    delete document.documentElement.dataset.pdDirectory;
    document.getElementById(STYLE_ID)?.remove();
    document.getElementById(LEGACY_STYLE_ID)?.remove();
    for (const frame of document.querySelectorAll('iframe')) {
      try {
        const frameDocument = frame.contentDocument;
        frameDocument?.body?.classList.remove('pd-shell-active');
        frameDocument?.getElementById(STYLE_ID)?.remove();
        frameDocument?.getElementById(LEGACY_STYLE_ID)?.remove();
        if (frameDocument) delete frameDocument.documentElement.dataset.pdTheme;
      } catch {
        // Cross-origin lecture frames cannot be cleaned up by the shared shell.
      }
    }
    currentConfig = null;
  };
}

export function updateLectureShell(activeId, activeTitle = '') {
  if (!currentConfig) return;
  currentActiveKey = activeId ?? null;
  const index = currentConfig.lectures.findIndex(item => item.id === currentActiveKey);
  const item = index >= 0 ? currentConfig.lectures[index] : null;
  document.documentElement.dataset.pdDirectory = String(!item);
  const position = document.querySelector('[data-pd-position]');
  const title = document.querySelector('[data-pd-title]');
  const currentButton = document.querySelector('[data-pd-open-drawer]');
  const displayNumber = item?.displayNumber ?? (item ? String(item.number).padStart(2, '0') : '');
  if (position) position.textContent = item
    ? `${currentConfig.subject} • Lecture ${displayNumber} of ${currentConfig.count ?? currentConfig.lectures.length}`
    : `${currentConfig.subject} • ${currentConfig.count ?? currentConfig.lectures.length} lectures`;
  if (title) title.textContent = activeTitle || item?.title || 'Choose a lecture to begin';
  if (currentButton) currentButton.textContent = item
    ? `Lecture ${displayNumber} of ${currentConfig.count ?? currentConfig.lectures.length} ▾`
    : 'Browse lectures ▾';
  const grid = document.querySelector('[data-pd-lecture-grid]');
  if (grid) renderLectureList(grid, currentConfig.lectures, currentActiveKey, document.querySelector('[data-pd-drawer-search]')?.value ?? '');
  const searchResults = document.querySelector('[data-pd-search-results]');
  const search = document.querySelector('[data-pd-search]');
  if (searchResults && search && !searchResults.hidden) renderLectureList(searchResults, currentConfig.lectures, currentActiveKey, search.value);
  const previous = document.querySelector('[data-pd-prev]');
  const next = document.querySelector('[data-pd-next]');
  if (previous) previous.disabled = index <= 0;
  if (next) next.disabled = index < 0 || index >= currentConfig.lectures.length - 1;
}