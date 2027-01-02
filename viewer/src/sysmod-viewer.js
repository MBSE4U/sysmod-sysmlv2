/* sysmod-viewer.js: the interface of the SYSMOD viewer. Shows a SYSMOD project of a SysML v2 model:
   the SYSMOD Map, problem statement, system idea and objectives, stakeholders, needs, requirements, use cases and the
   system context diagrams. The model comes from
     - a SysML v2 API server (the browser asks the server directly, or through a relay; see sysmod-viewer-api.js),
     - the Delivery Drone example (a SysML v2 engine reads the SYSMOD files in the browser; only where cfg.engine is set),
     - files of the visitor: .json (elements as the API delivers them) or, with cfg.engine, .sysml.
   Nothing is sent anywhere else. All texts from the model are inserted with textContent, never as HTML.
   The same file runs in github.com/Open-MBEE/sysmod-sysmlv2-api (web/index.html), on mbse4u.com/tools/sysmod-viewer/ and in
   github.com/MBSE4U/sysmod-sysmlv2 (viewer/, also as one self-contained file dist/sysmod-viewer.html):
   without cfg.engine there is no example and no .sysml files (only .json), without cfg.relay no relay. */

// ---------- small DOM and text helpers ----------

const SVGNS = 'http://www.w3.org/2000/svg';
const isContent = (k) => k != null && k !== false && k !== '';
const toNode = (k) => (k.nodeType ? k : document.createTextNode(String(k)));

function setAttribute(e, k, v) {
  if (v == null || v === false) return;
  if (k === 'class') e.className = v;
  else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
  else e.setAttribute(k, v === true ? '' : v);
}

/** An HTML element with attributes and children (strings become text nodes) */
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) setAttribute(e, k, v);
  e.append(...kids.flat(Infinity).filter(isContent).map(toNode));
  return e;
}

/** An SVG element with attributes and children */
function s(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v != null) e.setAttribute(k, v);
  }
  e.append(...kids.flat(Infinity).filter(isContent).map(toNode));
  return e;
}

/** text if the condition holds, else '' (keeps template literals flat) */
const when = (cond, text) => (cond ? text : '');
const clip = (text, n) => (text.length > n ? text.slice(0, n - 1) + '…' : text);
const nf = new Intl.NumberFormat('en');

/** Doc text as paragraphs: blank lines separate paragraphs, single line breaks are the line breaks of the source. */
function paras(text, cls = '', links = null) {
  return String(text || '')
    .split(/\n{2,}/)
    .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean).join(' '))
    .filter(Boolean)
    .map((p) => h('p', { class: cls }, links ? linkTerms(p, links) : p));
}

/** Text with the given terms (case-insensitive) as links to sections of the viewer, e.g. { 'stakeholder needs': 'sv-needs' } */
function linkTerms(text, links) {
  const terms = Object.keys(links).sort((a, b) => b.length - a.length);
  const re = new RegExp('\\b(' + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'gi');
  const out = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    out.push(text.slice(last, m.index), h('a', { href: '#' + links[m[0].toLowerCase()], class: 'sv-ref' }, m[0]));
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

/** Terms in explanatory texts that link to the sections further down */
const SECTION_LINKS = { 'stakeholder needs': 'sv-needs', 'system requirements': 'sv-requirements' };

function setStatus(el, text, kind = '') {
  el.textContent = text;
  el.dataset.kind = kind;
}

function errorBox(e) {
  return h('div', { class: 'mc-result mc-bad' },
    h('p', { class: 'mc-verdict' }, e?.message || String(e)),
    e?.hint ? h('p', { class: 'm-0' }, e.hint) : null,
    e?.url ? h('p', { class: 'mc-facts' }, h('code', {}, e.url)) : null);
}

const withHint = (message, hint) => Object.assign(new Error(message), { hint });

// ---------- the SysML v2 engine in the browser (example and .sysml files; only where cfg.engine is set) ----------

async function fetchBytes(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' could not be loaded (HTTP ' + r.status + ')');
  const raw = new Uint8Array(await r.arrayBuffer());
  if (raw[0] !== 0x1f || raw[1] !== 0x8b) return raw;   // the server already decompressed it
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot decompress the engine. Use a current Chrome, Edge, Firefox or Safari.');
  return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}

/** Modules that are already loaded (the single-file build sets them, because browsers do not load modules from blob: or file:
 * addresses there): { core, api, kernel }. Otherwise the viewer imports them from cfg.core, cfg.api and cfg.engine. */
const preloaded = globalThis.sysmodViewerModules || {};

let kernelPromise = null;
function loadKernel(engine) {
  kernelPromise ||= (async () => {
    const at = (name) => engine.base + name;
    const [k, wasm, bundle, snapshot] = await Promise.all([
      preloaded.kernel || import(at(engine.kernel)), fetchBytes(at(engine.wasm)), fetchBytes(at(engine.bundle)), fetchBytes(at(engine.snapshot)),
    ]);
    await k.default({ module_or_path: wasm });
    return { k, lib: new k.PreparedLibrary(new TextDecoder().decode(bundle), snapshot) };
  })().catch((err) => {
    kernelPromise = null;   // a failed start can be retried
    throw err;
  });
  return kernelPromise;
}

/** SysML v2 text files -> elements (SysML v2 API JSON), by the engine. Parse errors stop with a message. */
async function elementsFromSources(engine, files, statusEl) {
  setStatus(statusEl, 'Loading the SysML v2 engine (about 5 MB, once) …');
  const { k, lib } = await loadKernel(engine);
  setStatus(statusEl, 'Reading ' + files.length + ' files …');
  await new Promise((r) => setTimeout(r, 30));   // let the browser paint the status
  const json = JSON.stringify(files);
  const syntax = JSON.parse(k.checkSyntax(json)).filter((x) => x.stage === 'parse');
  if (syntax.length) {
    const errors = syntax.length + ' syntax error' + when(syntax.length > 1, 's');
    throw withHint(errors + ', the model cannot be read.', syntax.slice(0, 3).map((x) => x.unit + ', line ' + x.line + ': ' + x.message).join(' · '));
  }
  const session = k.Session.fromSourcesWithPreparedLibrary(json, lib);
  try {
    return JSON.parse(session.toFullJson(false, 'passthrough'));
  } finally {
    session.free();
  }
}

/** The elements of .json files (arrays of elements, or { elements: [...] }) */
async function elementsFromJsonFiles(files) {
  const texts = await Promise.all([...files].map((file) => file.text()));
  return texts.flatMap((text, i) => {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : data?.elements;
    if (!Array.isArray(list)) throw withHint(files[i].name + ' is not a list of elements.', 'Expected: a JSON array of elements as GET …/commits/{commit}/elements returns it.');
    return list;
  });
}

// ---------- rendering of a SYSMOD project ----------

const MAP = {
  problem: [['FEATURE'], ['STAKE', 'PS'], ['NE'], { title: 'System Specification', rows: [['SC'], ['UC', 'RE']] }],
  solution: [['BFAC'], ['SIC'], { title: 'Solution Architectures', rows: [['FUC', 'LAC'], ['PAC']] }],
};
const LABEL = {
  FEATURE: 'Features', STAKE: 'Stakeholders', PS: 'Problem Statement', NE: 'Needs', RE: 'Requirements', UC: 'Use Cases',
  SC: 'System Specification Architecture', BFAC: 'Brownfield Architecture', SIC: 'System Idea Architecture', FUC: 'Functional Architecture', LAC: 'Logical Architecture', PAC: 'Product Architecture',
};
const TARGET = { STAKE: 'sv-stakeholders', PS: 'sv-problem', NE: 'sv-needs', RE: 'sv-requirements', UC: 'sv-usecases' };
const targetOf = (k) => TARGET[k] || 'sv-ctx-' + k;

const section = (id, title, ...kids) => h('section', { class: 'sv-sec', id, 'aria-labelledby': id + '-h' }, h('h3', { id: id + '-h', class: 'display sv-h' }, title), ...kids);
const empty = (text) => h('p', { class: 'ui text-muted sv-empty' }, text);
const tag = (text) => (text ? h('span', { class: 'sv-tag' }, text) : null);
const typesText = (types) => when(types?.length, ' : ' + (types || []).join(', '));
const typesLine = (types) => (types?.length ? h('span', { class: 'notation text-muted' }, ': ' + types.join(', ')) : null);
const indent = (depth, prop) => (depth ? prop + ':' + depth * 1.25 + 'rem' : null);
const PREVIEW_ROWS = 5;
/** Name of the project shown (for the title of a table opened in a new tab) */
let currentProject = '';
const tableEl = (cols, rows) => h('table', { class: 'mc-files sv-table' },
  h('thead', {}, h('tr', {}, cols.map((c) => h('th', { scope: 'col' }, c)))),
  h('tbody', {}, rows));
/** A table; with more than PREVIEW_ROWS rows only the first ones, and a link that opens the whole table in a new tab */
const table = (cols, rows, title = '', noun = 'entries') => {
  if (rows.length <= PREVIEW_ROWS) return h('div', { class: 'overflow-x-auto' }, tableEl(cols, rows));
  const more = h('p', { class: 'ui sv-more' },
    `Showing ${PREVIEW_ROWS} of ${rows.length} ${noun}. `,
    h('a', { href: '#', onclick: (e) => { e.preventDefault(); openTable(title, cols, rows, more); } }, `Open all ${rows.length} in a new tab`, h('span', { 'aria-hidden': 'true' }, ' ↗')));
  return [h('div', { class: 'overflow-x-auto' }, tableEl(cols, rows.slice(0, PREVIEW_ROWS))), more];
};

/** "Back to the viewer" for a page in a new tab: it has no history to go back to, so the button closes the tab, which shows
    the viewer again where it was left */
function backButton(w) {
  const d = w.document;
  const button = d.importNode(h('button', { type: 'button', class: 'btn btn-ghost sv-back ui', title: 'Closes this tab' },
    h('span', { 'aria-hidden': 'true' }, '← '), 'Back to the viewer'), true);
  button.addEventListener('click', () => { w.opener?.focus(); w.close(); });
  return button;
}

/** The whole table in a new tab: an empty page of this site with its styles and the copied rows. The model is not sent
    anywhere; if the browser blocks the tab, the table is shown in full here instead. */
function openTable(title, cols, rows, more) {
  const w = window.open('', '_blank');
  if (!w) {
    more.previousElementSibling.replaceChildren(tableEl(cols, rows));
    more.remove();
    return;
  }
  const d = w.document;
  const name = currentProject;
  d.title = `${title}${name ? ' · ' + name : ''} · SYSMOD viewer`;
  d.documentElement.lang = document.documentElement.lang || 'en';
  d.documentElement.className = document.documentElement.className;
  for (const a of document.documentElement.attributes) if (a.name.startsWith('data-')) d.documentElement.setAttribute(a.name, a.value);
  for (const n of document.querySelectorAll('link[rel="stylesheet"], style, meta[name="color-scheme"]')) d.head.append(d.importNode(n, true));
  const meta = d.createElement('meta'); meta.setAttribute('charset', 'utf-8'); d.head.prepend(meta);
  d.body.className = 'sv-tab';
  const main = d.createElement('main');
  main.append(
    backButton(w),
    d.importNode(h('h1', { class: 'display sv-h' }, title), true),
    d.importNode(h('p', { class: 'ui text-muted' }, `${rows.length} rows${name ? ' from ' + name : ''}, from the SYSMOD viewer on ${location.host}.`), true),
    d.importNode(h('div', { class: 'overflow-x-auto' }, tableEl(cols, rows.map((r) => r.cloneNode(true)))), true));
  d.body.append(main);
}

/** Address of the PLEML editor (cfg.plemlEditor), the target of the Features cell when the model has a PLEML feature tree */
let plemlEditor = '/tools/pleml-editor/';
/** Artifacts of the Map that are not shown (cfg.hideArtifacts, keys of LABEL), and whether the MBSE environment is left out
    (cfg.hideEnvironment): for a host page that uses only a part of SYSMOD. This changes what is shown, not what is checked. */
let hiddenArtifacts = [];
let hideEnvironment = false;
function configureHidden(cfg) {
  hiddenArtifacts = cfg.hideArtifacts || [];
  hideEnvironment = !!cfg.hideEnvironment;
}
const shown = (k) => !hiddenArtifacts.includes(k);

/** The project as the viewer shows it: without its MBSE environment if the configuration hides it */
function readShownProject(core, model, projectId) {
  const v = core.readProject(model, projectId);
  if (hideEnvironment) v.environment = null;
  return v;
}

/** The Features cell: a link to the PLEML editor if the model has a PLEML feature tree */
function featureCell(v) {
  if (!v.map.FEATURE) {
    return h('span', { class: 'sv-cell', title: 'The model has no element with the PLEML keyword #featureTree' },
      'No PLEML Feature Tree found');
  }
  const names = v.featureTrees.map((t) => t.name).join(', ');
  return h('a', { class: 'sv-cell on', href: plemlEditor, target: '_blank', rel: 'noopener', title: 'Open the PLEML editor (feature tree: ' + names + ')' },
    LABEL.FEATURE, h('span', { class: 'sr-only' }, ' (PLEML feature tree ' + names + ', opens the PLEML editor in a new tab)'));
}

function mapCell(v, k, label = LABEL[k]) {
  if (k === 'FEATURE') return featureCell(v);
  const on = v.map[k];
  if (!on) {
    return h('span', { class: 'sv-cell', title: label + ': not in the model' },
      label, h('span', { class: 'sr-only' }, ' (not in the model)'));
  }
  return h('a', { class: 'sv-cell on', href: '#' + targetOf(k), title: 'Go to ' + label, onclick: (e) => { if (e.currentTarget.classList.contains('sv-cell-hidden')) e.preventDefault(); } },
    label, h('span', { class: 'sr-only' }, ' (in the model)'));
}

/** A row of cells of the Map Navigator, or a box with a title around the cells that belong together */
function mapRow(v, row) {
  // hidden artifacts have no cell; a row or a box without cells is left out
  if (Array.isArray(row)) return row.some(shown) ? h('div', { class: 'sv-row' }, row.filter(shown).map((k) => mapCell(v, k))) : null;
  const rows = row.rows.map((keys) => keys.filter(shown)).filter((keys) => keys.length);
  if (!rows.length) return null;
  return h('div', { class: 'sv-map-box', role: 'group', 'aria-label': row.title },
    h('p', { class: 'ui sv-map-box-h' }, row.title),
    // inside its box the specification architecture goes without the word "System"
    rows.map((keys) => h('div', { class: 'sv-row' }, keys.map((k) => mapCell(v, k, k === 'SC' ? 'Specification Architecture' : LABEL[k])))));
}

// ---------- the ZigZag view of the Map Navigator ----------
// The same artifacts as stops of a path, in the order of the steps of SYSMODDefaultProcess (and of the nested steps of
// SpecifySystem and ModelSolutionArchitecture), alternating between the problem space and the solution space.
const ZIGZAG = [
  ['BFAC', 'solution'], ['PS', 'problem'], ['STAKE', 'problem'], ['NE', 'problem'], ['SIC', 'solution'], ['SC', 'problem'],
  ['UC', 'problem'], ['RE', 'problem'], ['VC', 'problem'], ['FUC', 'solution'], ['LAC', 'solution'], ['PAC', 'solution'],
  ['VC', 'solution'], // again: implemented and bound to the system under verification after the architectures
];

function zigzagView(v) {
  const x = { problem: 62, middle: 195, solution: 328 };
  const top = 56, dy = 34, textX = 420;
  const labelOf = (k) => (k === 'SC' ? 'Specification Architecture' : k === 'VC' ? 'Verification Cases' : LABEL[k]);
  // the verification cases have no section of their own: their stop shows only whether the model has them
  const has = (k) => (k === 'VC' ? v.solution.verificationCases.length > 0 : !!v.map[k]);
  const stops = [
    { space: 'middle', kind: 'start', label: 'Start', on: true },
    { space: 'middle', kind: 'ring', label: 'Project: ' + v.name, on: true, href: '#sv-project' },
    ...ZIGZAG.filter(([k]) => k === 'VC' || shown(k)).map(([k, space]) => ({ space, kind: space, label: labelOf(k), on: has(k), href: has(k) && k !== 'VC' ? '#' + targetOf(k) : null })),
    { space: 'middle', kind: 'end', label: 'End', on: true },
  ].map((stop, i) => ({ ...stop, x: x[stop.space], y: top + i * dy }));
  const height = top + stops.length * dy;
  const lines = stops.slice(1).map((b, i) => {
    const a = stops[i];
    const back = a.space === 'solution' && b.space === 'problem';
    return s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: back ? 'sv-zz-back' : 'sv-zz-line' });
  });
  const mark = (p) => (p.kind === 'solution'
    ? s('rect', { x: p.x - 9, y: p.y - 9, width: 18, height: 18, class: 'sv-zz-mark' })
    : s('circle', { cx: p.x, cy: p.y, r: p.kind === 'problem' ? 9 : 7, class: 'sv-zz-mark' }));
  const node = (p) => {
    // the whole row from the stop to the end of its label takes the click
    const kids = [s('rect', { x: p.x - 14, y: p.y - dy / 2, width: 760 - p.x + 14, height: dy, class: 'sv-zz-hit' }), mark(p), s('text', { x: textX, y: p.y + 5 }, p.label + (p.on ? '' : ' (not in the model)'))];
    const cls = 'sv-zz-stop sv-zz-' + p.kind + (p.on ? '' : ' sv-zz-off');
    return p.href ? s('a', { class: cls, href: p.href }, kids) : s('g', { class: cls }, kids);
  };
  const space = (key, title) => [
    s('rect', { x: x[key] - 55, y: 30, width: 110, height: height - 40, rx: 10, class: 'sv-zz-space sv-zz-space-' + key }),
    s('text', { x: x[key], y: 20, class: 'sv-zz-head' }, title),
  ];
  return h('div', { class: 'sv-zz' },
    s('svg', { viewBox: `0 0 760 ${height}`, role: 'group', 'aria-label': 'ZigZag path through the problem space and the solution space' },
      space('problem', 'Problem space'), space('solution', 'Solution space'), lines, stops.map(node)));
}

/** The Grid view and the ZigZag view with the switch between them; a project opens in the Grid view */
function mapViews(v, grid) {
  const views = [['grid', 'Grid', grid], ['zigzag', 'ZigZag', zigzagView(v)]];
  const buttons = views.map(([id, title]) => h('button', { type: 'button', class: 'ui sv-switch-btn', onclick: () => show(id) }, title));
  function show(id) {
    views.forEach(([other, , el], i) => {
      el.hidden = other !== id;
      buttons[i].setAttribute('aria-pressed', String(other === id));
    });
  }
  show('grid');
  return [h('div', { class: 'sv-switch', role: 'group', 'aria-label': 'View of the map' }, buttons), ...views.map(([, , el]) => el)];
}

function mapSection(v) {
  const jump = (id, kind, name) => h('a', { class: 'sv-cell on', href: '#' + id, title: 'Go to the ' + kind },
    h('span', {}, kind + ': ' + name));
  const sysmodMap = h('div', { class: 'sv-map' },
    h('div', { class: 'sv-row sv-map-context' },
      jump('sv-project', 'Project', v.name),
      v.environment ? jump('sv-env', 'MBSE Environment', v.environment.name) : null),
    ['problem', 'solution'].map((side) => h('div', { class: 'sv-space sv-' + side },
      h('p', { class: 'stereo sv-space-h' }, side + ' space'),
      MAP[side].map((row) => mapRow(v, row)))));
  const passed = (c) => c.status === 'passed';
  const checks = h('ul', { class: 'sv-checks' }, v.checks.map((c) => h('li', { class: 'sv-check ' + c.status },
    h('span', { class: 'sv-check-mark', 'aria-hidden': 'true' }, passed(c) ? '✓' : '!'),
    h('span', {}, h('strong', {}, c.title), ' ', h('span', { class: 'sr-only' }, passed(c) ? '(passed) ' : '(open) '), c.text))));
  return section('sv-map', 'SYSMOD Map Navigator', h('p', { class: 'ui text-muted m-0 mb-3' }, 'Which SYSMOD artifacts the project has. Click one to go to it and its views.'), mapViews(v, sysmodMap),
    h('details', { class: 'sv-details' }, h('summary', { class: 'ui' }, 'Completeness: ' + v.checks.filter(passed).length + ' of ' + v.checks.length), checks));
}

function projectHead(v, sourceLabel, size, ms) {
  const facts = [when(v.sysmodVersion, 'SYSMOD ' + v.sysmodVersion), when(v.coverView, 'cover view: ' + v.coverView)].filter(Boolean).join(' · ');
  const origin = 'Source: ' + sourceLabel + ' · ' + nf.format(size) + ' elements' + when(ms, ' · read in ' + Math.round(ms) + ' ms');
  return h('header', { class: 'sv-head', id: 'sv-project' },
    h('p', { class: 'stereo m-0' }, 'project'),
    h('h2', { class: 'display display-md m-0' }, v.name),
    v.qualifiedName ? h('p', { class: 'notation text-muted m-0' }, v.qualifiedName) : null,
    facts ? h('p', { class: 'ui text-muted m-0 sv-origin' }, facts) : null,
    h('p', { class: 'ui text-muted sv-origin' }, origin),
    v.purpose ? h('p', { class: 'sv-purpose' }, h('span', { class: 'ui font-semibold' }, 'Purpose: '), v.purpose) : null,
    v.scope ? h('p', { class: 'sv-purpose' }, h('span', { class: 'ui font-semibold' }, 'Scope: '), v.scope) : null,
    v.owner ? h('p', { class: 'ui m-0' }, h('span', { class: 'font-semibold' }, 'Project owner: '), v.owner) : null,
    // the views of the step SetupProject: the project cover, its management summary and the SYSMOD Map
    viewsBlock(v.views, v.id));
}

function problemSection(v) {
  const ps = v.problemStatement?.doc;
  return section('sv-problem', 'Problem statement', ps ? h('blockquote', { class: 'sv-quote' }, paras(ps)) : empty('No problem statement in the model.'));
}

function ideaSection(v) {
  const idea = v.systemIdea
    ? [h('p', { class: 'ui m-0 mb-2' }, h('strong', {}, v.systemIdea.name), typesLine(v.systemIdea.types)), h('div', { class: 'prose max-w-[46rem]' }, paras(v.systemIdea.doc))]
    : empty('No system idea context in the model.');
  const items = v.objectives.items;
  const objectives = items.length ? [
    h('h4', { class: 'ui sv-h4' }, 'System objectives'),
    v.objectives.doc ? h('div', { class: 'prose max-w-[46rem] text-muted' }, paras(v.objectives.doc, '', SECTION_LINKS)) : null,
    h('ul', { class: 'sv-list' }, items.map((o) => h('li', { style: indent(o.depth, 'margin-left') }, h('strong', { class: 'ui' }, o.name), typesLine(o.types), paras(o.doc, 'm-0')))),
  ] : null;
  return section('sv-idea', 'System idea', idea, objectives);
}

function stakeholderSection(v) {
  if (!v.stakeholders.length) return section('sv-stakeholders', 'Stakeholders', empty('No stakeholders in the model.'));
  const row = (x) => h('tr', {},
    h('td', {}, h('strong', {}, x.name), x.owner ? [' ', tag('project owner')] : null, h('br'), h('span', { class: 'notation text-muted' }, x.element + typesText(x.types))),
    h('td', { class: 'sv-text' }, paras(x.doc, 'm-0')), h('td', {}, x.risk), h('td', {}, x.effort), h('td', {}, x.categories), h('td', {}, x.contact));
  return section('sv-stakeholders', 'Stakeholders', table(['Stakeholder', 'Description', 'Risk', 'Effort', 'Categories', 'Contact'], v.stakeholders.map(row), 'Stakeholders', 'stakeholders'));
}

function needsSection(v) {
  if (!v.needs.length) return section('sv-needs', 'Stakeholder needs', empty('No stakeholder needs in the model.'));
  const row = (x) => h('tr', {},
    h('td', { style: indent(x.depth, 'padding-left') }, h('strong', {}, x.name), h('br'), typesLine(x.types)),
    h('td', { class: 'sv-text' }, paras(x.doc, 'm-0')), h('td', {}, x.stakeholders), h('td', {}, x.priority));
  return section('sv-needs', 'Stakeholder needs', table(['Need', 'Text', 'Stakeholders', 'Priority'], v.needs.map(row), 'Stakeholder needs', 'needs'));
}

function requirementsSection(v) {
  const spec = v.specification;
  const specLine = spec ? h('p', { class: 'ui text-muted m-0 mb-3' }, h('span', { class: 'notation' }, spec.name + when(spec.types.length, ' : ' + spec.types[0]))) : null;
  if (!v.requirements.length) return section('sv-requirements', 'System requirements', specLine, empty('No system requirements in the model.'));
  const row = (x) => h('tr', {},
    h('td', { style: indent(x.depth, 'padding-left') }, x.shortName ? h('span', { class: 'notation' }, '<' + x.shortName + '> ') : null, h('strong', {}, x.name), h('br'), typesLine(x.types)),
    h('td', { class: 'sv-text' }, paras(x.doc, 'm-0')), h('td', {}, x.obligation), h('td', {}, x.stability), h('td', { class: 'sv-text' }, x.motivation), h('td', {}, x.stakeholders));
  return section('sv-requirements', 'System requirements', specLine,
    table(['Requirement', 'Text', 'Obligation', 'Stability', 'Motivation', 'Stakeholders'], v.requirements.map(row), 'System requirements', 'requirements'));
}

function useCaseCard(u) {
  const facts = [['Trigger', u.trigger], ['Result', u.result], ['Precondition', u.precondition], ['Postcondition', u.postcondition], ['Motivation', u.motivation], ['Actors', u.actors], ['Subject', u.subject]]
    .filter(([, val]) => val);
  const steps = u.steps.length
    ? h('details', {}, h('summary', { class: 'ui' }, u.steps.length + ' steps'), h('ol', { class: 'sv-steps notation' }, u.steps.map((st) => h('li', {}, st))))
    : null;
  return h('article', { class: 'bk bk-usage sv-card' },
    h('div', { class: 'bk-head' }, h('p', { class: 'stereo m-0' }, 'use case'), h('h4', { class: 'bk-title sv-card-title' }, u.name), typesLine(u.types)),
    h('div', { class: 'bk-comp' }, paras(u.doc, 'm-0'), h('dl', { class: 'sv-dl' }, facts.map(([k, val]) => [h('dt', {}, k), h('dd', {}, val)])), steps));
}

function useCaseSection(v) {
  const content = v.useCases.length ? h('div', { class: 'sv-cards' }, v.useCases.map(useCaseCard)) : empty('No system use cases in the specification context.');
  return section('sv-usecases', 'System use cases', content);
}

// ---------- context diagram (SVG) ----------

function contextView(c) {
  const counts = ' · ' + c.actors.length + ' actors · ' + c.links.length + ' interfaces · ' + (c.system?.ports?.length || 0) + ' system ports · '
    + c.parts.length + ' parts' + when(c.systemImpl, ' (white box)');
  const facts = h('p', { class: 'ui text-muted m-0 mb-3' }, h('span', { class: 'notation' }, c.context.name + when(c.context.types.length, ' : ' + c.context.types[0])), counts);
  return [facts, h('figure', { class: 'sv-fig' }, diagram(c), h('figcaption', { class: 'sr-only' }, describe(c))),
    c.context.doc ? h('details', { class: 'sv-details' }, h('summary', { class: 'ui' }, 'Description'), h('div', { class: 'prose max-w-[46rem]' }, paras(c.context.doc))) : null];
}

/** The diagram in words, for screen readers */
function describe(c) {
  const actor = (a) => a.name + when(a.stereotypes.length, ' (' + a.stereotypes.join(', ') + ')');
  const ports = (l) => when(l.actorPort || l.systemPort, ' (' + (l.actorPort || '?') + ' to ' + (l.systemPort || '?') + ')');
  const link = (l) => (l.name || 'interface') + ports(l);
  return 'System context ' + c.context.name + ': system of interest ' + (c.system?.name || 'missing')
    + when(c.parts.length, ' with the parts ' + c.parts.map((p) => p.name).join(', '))
    + '; actors ' + (c.actors.map(actor).join(', ') || 'none')
    + when(c.links.length, '; interfaces ' + c.links.map(link).join(', ')) + '.';
}

const D = { W: 960, ACT_W: 180, ACT_H: 62, GAP: 26, PAD: 20, LANE: 140, PART_H: 40 };

/** Positions of the diagram: the system box in the middle, its parts in one or two columns */
function layout(c) {
  const rows = Math.max(Math.ceil(c.actors.length / 2), 1);
  const sysX = D.PAD + D.ACT_W + D.LANE, sysW = D.W - 2 * sysX;
  const partCols = sysW > 300 ? 2 : 1;
  const partW = (sysW - 36 - (partCols - 1) * 14) / partCols;
  const partRows = Math.ceil(c.parts.length / partCols);
  const sysInner = 64 + (partRows ? partRows * (D.PART_H + 12) + 6 : 10);
  const H = Math.max(rows * D.ACT_H + (rows - 1) * D.GAP, sysInner) + 2 * D.PAD;
  const sysY = D.PAD + Math.max(0, (H - 2 * D.PAD - sysInner) / 2);
  const sysH = Math.max(sysInner, Math.min(H - 2 * D.PAD, sysInner + 40));
  return { H, sysX, sysW, sysY, sysH, partCols, partW };
}

function systemBox(c, L) {
  const name = c.system?.name || '';
  const sys = s('g', { class: 'sv-sys' },
    s('rect', { x: L.sysX, y: L.sysY, width: L.sysW, height: L.sysH, rx: 10 }),
    s('text', { x: L.sysX + L.sysW / 2, y: L.sysY + 22, class: 'sv-st', 'text-anchor': 'middle' }, '«' + (c.system?.stereotypes?.[0] || 'system') + '»'),
    s('text', { x: L.sysX + L.sysW / 2, y: L.sysY + 42, class: 'sv-name', 'text-anchor': 'middle' }, s('title', {}, name), clip(name || '(no system of interest)', 40)));
  c.parts.forEach((p, i) => {
    const x = L.sysX + 18 + (i % L.partCols) * (L.partW + 14), y = L.sysY + 60 + Math.floor(i / L.partCols) * (D.PART_H + 12);
    const label = p.name + when(p.types[0], ' : ' + p.types[0]) + when(p.multiplicity, ' [' + p.multiplicity + ']');
    sys.append(s('g', { class: 'sv-part' }, s('title', {}, label), s('rect', { x, y, width: L.partW, height: D.PART_H, rx: 4 }),
      s('text', { x: x + L.partW / 2, y: y + 25, 'text-anchor': 'middle' }, clip(label, Math.floor(L.partW / 7.2)))));
  });
  return sys;
}

/** Long interface names on two lines, broken at a word boundary of the camelCase name (operator|Interface) */
function splitLabel(label) {
  if (label.length <= 18) return [label];
  const cuts = [...label.matchAll(/(?<=[a-z0-9])(?=[A-Z])|(?<=[,_ -])/g)].map((m) => m.index).filter((i) => i > 2 && i < label.length - 2);
  if (!cuts.length) return [label];
  const middle = label.length / 2;
  const cut = cuts.reduce((best, i) => (Math.abs(i - middle) < Math.abs(best - middle) ? i : best), cuts[0]);
  return [label.slice(0, cut).trim(), label.slice(cut).trim()];
}

const unique = (list) => [...new Set(list.filter(Boolean))].join(', ');

/** The interface label above the line, the ports below it, and the port squares on the borders */
function drawLink(g, links, a, ends) {
  const { ax, cy, sx, sy, side, systemName } = ends;
  const mx = (ax + sx) / 2;
  const label = links.map((l) => l.name || 'interface').join(', ');
  const parts = splitLabel(label);
  g.lines.append(s('text', { x: mx, y: cy - 8 - (parts.length - 1) * 13, 'text-anchor': 'middle', class: 'sv-ifc' }, s('title', {}, label),
    parts.map((t, i) => s('tspan', { x: mx, dy: i ? 13 : 0 }, clip(t, 19)))));
  const ap = unique(links.map((l) => l.actorPort)), sp = unique(links.map((l) => l.systemPort));
  if (ap) g.ports.append(s('rect', { x: ax - 4, y: cy - 4, width: 8, height: 8, class: 'sv-port' }, s('title', {}, a.name + '.' + ap)));
  if (sp) g.ports.append(s('rect', { x: sx - 4, y: sy - 4, width: 8, height: 8, class: 'sv-port' }, s('title', {}, systemName + '.' + sp)));
  if (!ap && !sp) return;
  // two lines, left port above the right one, so that long names fit into the lane between the boxes
  const [l, r] = side === 'left' ? [ap || '·', sp || '·'] : [sp || '·', ap || '·'];
  const my = (cy + sy) / 2 + 15;
  g.lines.append(s('text', { x: mx, y: my, 'text-anchor': 'middle', class: 'sv-portname' }, s('title', {}, 'ports: ' + l + ' ↔ ' + r),
    s('tspan', { x: mx, dy: 0 }, clip(l, 19) + ' ↔'), s('tspan', { x: mx, dy: 12 }, clip(r, 19))));
}

/** An actor box; a «user» gets a small stick figure in it */
function actorBox(a, x, y) {
  const st = a.stereotypes[0] || 'actor';
  const title = a.name + typesText(a.types) + when(a.doc, '\n' + a.doc);
  const g = s('g', { class: 'sv-actor sv-' + st }, s('title', {}, title));
  const fig = st === 'user' ? 22 : 0, tx = x + fig + (D.ACT_W - fig) / 2;
  g.append(s('rect', { x, y, width: D.ACT_W, height: D.ACT_H, rx: st === 'environmentalEffect' ? 28 : 4 }));
  if (fig) {
    const fx = x + 18, fy = y + 13;
    const figure = 'M' + fx + ' ' + (fy + 5) + 'v15M' + (fx - 8) + ' ' + (fy + 11) + 'h16M' + fx + ' ' + (fy + 20) + 'l-7 12M' + fx + ' ' + (fy + 20) + 'l7 12';
    g.append(s('circle', { cx: fx, cy: fy, r: 5 }), s('path', { class: 'sv-fig-line', d: figure }));
  }
  g.append(s('text', { x: tx, y: y + 24, 'text-anchor': 'middle', class: 'sv-st' }, '«' + st + '»'),
    s('text', { x: tx, y: y + 44, 'text-anchor': 'middle', class: 'sv-name' }, clip(a.name, fig ? 18 : 21)));
  return g;
}

/** The actors of one side, with the lines to the system box */
function placeActors(g, c, L, list, side) {
  const linksOf = (a) => c.links.filter((l) => l.actor === a.id);
  const off = (L.H - 2 * D.PAD - (list.length * D.ACT_H + (list.length - 1) * D.GAP)) / 2;
  const left = side === 'left';
  list.forEach((a, i) => {
    const x = left ? D.PAD : D.W - D.PAD - D.ACT_W, y = D.PAD + off + i * (D.ACT_H + D.GAP);
    const cy = y + D.ACT_H / 2, ax = left ? x + D.ACT_W : x, sx = left ? L.sysX : L.sysX + L.sysW;
    const sy = Math.min(Math.max(cy, L.sysY + 14), L.sysY + L.sysH - 14);
    const links = linksOf(a);
    g.lines.append(s('line', { x1: ax, y1: cy, x2: sx, y2: sy, class: links.length ? '' : 'sv-nolink' }));
    if (links.length) drawLink(g, links, a, { ax, cy, sx, sy, side, systemName: c.system?.name || 'system' });
    g.actors.append(actorBox(a, x, y));
  });
}

function diagram(c) {
  const L = layout(c);
  const svg = s('svg', { viewBox: '0 0 ' + D.W + ' ' + L.H, class: 'sv-svg', role: 'img', 'aria-label': 'Context diagram of ' + c.context.name });
  const g = { lines: s('g', { class: 'sv-lines' }), actors: s('g', {}), ports: s('g', {}) };
  placeActors(g, c, L, c.actors.filter((_, i) => i % 2 === 0), 'left');
  placeActors(g, c, L, c.actors.filter((_, i) => i % 2 === 1), 'right');
  svg.append(g.lines, systemBox(c, L), g.actors, g.ports);
  if (!c.actors.length) svg.append(s('text', { x: D.PAD, y: D.PAD + 14, class: 'sv-st' }, 'no actors'));
  return svg;
}

// ---------- the views of the elements: sections that open and close ----------

/** The address of a rendering of a view (e.g. 'problemStatementView.svg'), or null: the example model has them (cfg.example.views,
 * default <example dir>views/, or the map cfg.example.renderings of a single-file build); other models have none */
let renderingOf = () => null;
/** Whether the AI renderings made in advance belong to what is shown for an element: they show the Delivery Drone project and
 * its environment, not the other projects of the example nor the MicroStory models */
let hasExampleAI = () => false;
/** Whether AI views can be generated: not for the Delivery Drone example, which comes with renderings made in advance */
let aiGenerate = true;

// ---------- AI renderings: generated in the browser with the visitor's own Anthropic API key ----------

/** The model and core module for the AI renderings of the shown project (set by render) */
let aiModel = null, aiCore = null;
let aiProject = null;

/**
 * The AI settings of the visitor: the provider, and per provider the model, the address (custom and local servers) and the
 * key. Keys stay in this page (aiKeys) unless the visitor chooses to remember them in the browser's local storage.
 */
const AI_CACHE = 'sysmod-viewer.ai.', AI_SET = 'sysmod-viewer.ai-';
const aiKeys = {};
const store = {
  get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
  set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch { return false; } },
};
// a key remembered by an earlier version of the viewer (Anthropic only)
if (store.get('sysmod-viewer.anthropic-key') && !store.get(AI_SET + 'key.anthropic')) { store.set(AI_SET + 'key.anthropic', store.get('sysmod-viewer.anthropic-key')); store.set('sysmod-viewer.anthropic-key', ''); }
const aiSettings = (id = store.get(AI_SET + 'provider') || 'anthropic') => {
  const provider = aiCore.aiProvider(id);
  return {
    provider,
    key: aiKeys[provider.id] || store.get(AI_SET + 'key.' + provider.id),
    model: store.get(AI_SET + 'model.' + provider.id) || provider.model,
    baseUrl: store.get(AI_SET + 'url.' + provider.id) || provider.baseUrl,
  };
};

/** A call of the AI provider from the browser; the JSON answer or a readable error */
async function aiFetch(provider, { url, init }) {
  let r;
  try {
    r = await fetch(url, init);
  } catch {
    throw new Error(provider.keyless
      ? `${provider.label} is not reachable at ${url.replace(/\/(chat\/completions|messages|models)$/, '')}. Is it running, and does it accept calls from web pages? For Ollama, start it with the environment variable OLLAMA_ORIGINS=* (or the address of this page).`
      : `${provider.label} is not reachable from this page: the network or a browser extension blocks it, the address is wrong, or the provider does not accept calls from web pages. Try another provider, e.g. OpenRouter, or tools/ai-renderings.mjs.`);
  }
  const body = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(aiCore.aiErrorText(provider, r.status, body, r.statusText)), { status: r.status });
  return body;
}
const callAI = async (st, request) => aiCore.aiAnswerText(st.provider, await aiFetch(st.provider, aiCore.aiHttp(st.provider, st, request, { browser: true })));

/**
 * An AI rendering with the answer streamed piece by piece (server-sent events), so that the page can show the progress:
 * onProgress({ text, thinking }) after each piece. Falls back to the whole answer if the provider does not stream.
 * signal: an AbortSignal to stop.
 */
async function streamAI(st, request, onProgress, signal) {
  const { url, init } = aiCore.aiHttp(st.provider, st, request, { browser: true, stream: true });
  let r;
  try {
    r = await fetch(url, { ...init, signal });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    return callAI(st, request);   // the provider may refuse streaming from a page; the plain call explains what is wrong
  }
  if (!r.ok) {
    const body = await r.json().catch(() => null);
    throw Object.assign(new Error(aiCore.aiErrorText(st.provider, r.status, body, r.statusText)), { status: r.status });
  }
  if (!(r.headers.get('content-type') || '').includes('event-stream') || !r.body) {
    return aiCore.aiAnswerText(st.provider, await r.json());
  }
  const reader = r.body.getReader(), dec = new TextDecoder();
  let buf = '', text = '', thinking = false;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;
      let ev;
      try { ev = JSON.parse(data); } catch { continue; }
      const e = aiCore.aiStreamEvent(st.provider, ev);
      if (e.error) throw new Error(`${st.provider.label}: ${e.error}`);
      if (e.thinking) thinking = true;
      if (e.text) { text += e.text; thinking = false; }
      if (e.text || e.thinking) onProgress?.({ text, thinking });
    }
  }
  return text;
}

/** Elapsed seconds as "12 s" or "1 min 5 s" */
const elapsed = (t0) => { const s = Math.round((Date.now() - t0) / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`; };

/**
 * The AI views of the shown project, for "Generate all AI views": one entry per card, { card, view, label, has(), run() }.
 * run() generates with the current settings; has() tells whether the browser already has a result.
 */
let aiJobs = [];

/** A data: URL of an SVG text. An SVG shown as <img> runs no scripts and loads nothing. */
function svgDataUrl(svg) {
  const bytes = new TextEncoder().encode(svg);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return 'data:image/svg+xml;base64,' + btoa(bin);
}

/** Inline markdown (bold, italic, code, links) as nodes; text stays text, so nothing from the answer becomes HTML */
function mdInline(text) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\s][^*]*)\*|_([^_\s][^_]*)_|`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\))/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2] || m[3]) out.push(h('strong', {}, m[2] || m[3]));
    else if (m[4] || m[5]) out.push(h('em', {}, m[4] || m[5]));
    else if (m[6]) out.push(h('code', {}, m[6]));
    else out.push(h('a', { href: m[8], rel: 'noopener noreferrer', target: '_blank' }, m[7]));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Markdown as DOM nodes: headings (also "#Title" without a space), lists, tables, quotes, rules, paragraphs */
function markdownNodes(md) {
  const lines = String(md).replace(/<!-{2}[\s\S]*?-{2}>/g, '').replace(/\r\n?/g, '\n').split('\n');
  const out = [];
  let para = [], list = null;
  const flush = () => {
    if (para.length) { out.push(h('p', {}, mdInline(para.join(' ')))); para = []; }
    if (list) { out.push(list); list = null; }
  };
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    let m;
    if (!l.trim()) { flush(); continue; }
    if ((m = l.match(/^\s*(#{1,6})\s*(.+?)\s*#*\s*$/))) { flush(); out.push(h('h' + Math.min(6, m[1].length + 2), { class: 'sv-ai-h' }, mdInline(m[2]))); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { flush(); out.push(h('hr')); continue; }
    if (/^\s*\|/.test(l) && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1] || '')) {
      flush();
      const head = cells(l), rows = [];
      i += 2;
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]));
      i--;
      out.push(h('table', { class: 'sv-table' }, h('thead', {}, h('tr', {}, head.map((c) => h('th', {}, mdInline(c))))),
        h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, mdInline(c))))))));
      continue;
    }
    if ((m = l.match(/^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/))) {
      if (para.length) { out.push(h('p', {}, mdInline(para.join(' ')))); para = []; }
      const tagName = m[1] ? 'ol' : 'ul';
      if (!list || list.tagName.toLowerCase() !== tagName) { if (list) out.push(list); list = h(tagName); }
      list.append(h('li', {}, mdInline(m[2])));
      continue;
    }
    if ((m = l.match(/^\s*>\s?(.*)$/))) { flush(); out.push(h('blockquote', {}, mdInline(m[1]))); continue; }
    if (list) { out.push(list); list = null; }
    para.push(l.trim());
  }
  flush();
  return out;
}

/** The note below a rendering of the example that was made in advance */
const exampleNote = () => 'Rendering of the example, made in advance.' + (aiGenerate ? ' Generate with AI makes it for the model as it is now.' : '');

/** The result of an AI rendering in a card: an SVG as image, markdown as text */
function aiOutput(result, note) {
  return h('div', { class: 'sv-ai-out' },
    result.kind === 'svg' ? h('img', { class: 'sv-view-img', src: svgDataUrl(result.text), alt: 'AI rendering' }) : h('div', { class: 'sv-ai-md' }, markdownNodes(result.text)),
    note ? h('p', { class: 'ui text-muted sv-ai-note m-0' }, note) : null);
}

/**
 * The AI settings: provider, address (custom and local servers), API key (in the page, or remembered in the browser),
 * model with "Load the models", "Forget the key". status: where messages go; intro: what is sent where.
 * Returns { form, fill(providerId?), take(), focus() }: fill shows the stored settings, take keeps those of the form.
 */
function aiSettingsForm(status, intro) {
  const providerSel = h('select', { class: 'sv-filter-select sv-ai-provider', 'aria-label': 'AI provider' }, aiCore.AI_PROVIDERS.map((p) => h('option', { value: p.id }, p.label)));
  const urlIn = h('input', { type: 'url', class: 'sv-ai-model notation sv-ai-url', 'aria-label': 'Address', spellcheck: 'false', placeholder: 'https://…/v1' });
  const keyIn = h('input', { type: 'password', class: 'sv-ai-key', autocomplete: 'off', 'aria-label': 'API key' });
  const modelIn = h('input', { type: 'text', class: 'sv-ai-model notation sv-ai-modelname', 'aria-label': 'Model', spellcheck: 'false' });
  const modelList = h('datalist', { id: 'sv-ai-models-' + Math.random().toString(36).slice(2) });
  modelIn.setAttribute('list', modelList.id);
  const loadModels = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'Load the models');
  const remember = h('input', { type: 'checkbox' });
  const keyLink = h('a', { target: '_blank', rel: 'noopener noreferrer' }, 'Get a key');
  const keyRow = h('label', {}, 'API key ', keyIn, keyLink);
  const urlRow = h('label', {}, 'Address ', urlIn);
  const rememberRow = h('label', { class: 'sv-ai-check' }, remember, ' Remember the key in this browser');
  const forget = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'Forget the key');
  const form = h('div', { class: 'sv-ai-form ui', hidden: true },
    h('p', { class: 'm-0' }, intro),
    h('label', {}, 'Provider ', providerSel), urlRow, keyRow, rememberRow,
    h('label', {}, 'Model ', modelIn, modelList, loadModels), h('div', {}, forget));

  const fill = (id) => {
    const st = aiSettings(id);
    providerSel.value = st.provider.id;
    urlIn.value = st.baseUrl;
    urlRow.hidden = !['custom', 'ollama'].includes(st.provider.id) && st.baseUrl === st.provider.baseUrl;
    keyIn.value = st.key;
    keyIn.placeholder = st.provider.keyless ? '' : 'the key of your ' + st.provider.label.replace(/ \(.*$/, '') + ' account';
    keyRow.hidden = rememberRow.hidden = !!st.provider.keyless;
    keyLink.hidden = !st.provider.keys;
    if (st.provider.keys) keyLink.href = st.provider.keys;
    remember.checked = !!store.get(AI_SET + 'key.' + st.provider.id);
    modelIn.value = st.model;
    modelIn.placeholder = st.provider.keyless ? 'e.g. a model you pulled' : '';
    modelList.replaceChildren();
    forget.hidden = !st.key;
  };
  providerSel.addEventListener('change', () => fill(providerSel.value));
  /** the settings of the form, kept for the next calls (the key in the page, and in the browser if chosen) */
  const take = () => {
    const provider = aiCore.aiProvider(providerSel.value);
    const st = { provider, key: provider.keyless ? '' : keyIn.value.trim(), model: modelIn.value.trim(), baseUrl: urlIn.value.trim() || provider.baseUrl };
    store.set(AI_SET + 'provider', provider.id);
    store.set(AI_SET + 'model.' + provider.id, st.model !== provider.model ? st.model : '');
    store.set(AI_SET + 'url.' + provider.id, st.baseUrl !== provider.baseUrl ? st.baseUrl : '');
    aiKeys[provider.id] = st.key;
    store.set(AI_SET + 'key.' + provider.id, remember.checked ? st.key : '');
    return st;
  };
  forget.addEventListener('click', () => {
    const id = providerSel.value;
    delete aiKeys[id];
    store.set(AI_SET + 'key.' + id, '');
    keyIn.value = '';
    forget.hidden = true;
    status.textContent = 'The key is forgotten.';
  });
  loadModels.addEventListener('click', async () => {
    const st = take();
    status.textContent = `Loading the models of ${st.provider.label} …`;
    try {
      const names = aiCore.aiModelNames(await aiFetch(st.provider, aiCore.aiModelsHttp(st.provider, st, { browser: true })));
      modelList.replaceChildren(...names.map((n) => h('option', { value: n })));
      status.textContent = names.length ? `${names.length} models: choose one in the field Model.` : 'The provider listed no models.';
      if (names.length) modelIn.focus();
    } catch (e) { status.textContent = e.message; }
  });
  return { form, fill, take, focus: () => (aiSettings().provider.keyless ? modelIn : keyIn).focus() };
}

/**
 * The AI part of a view card with an AI rendering: the prompt, a button that generates the rendering with the visitor's AI
 * provider and key, and what was generated before for the same request (kept in the browser). The settings (provider,
 * model, address, key) open before the first call and with the link "AI settings"; they say what is sent where.
 */
function aiPanel(view, subjectId, card, files = []) {
  const panel = h('div', { class: 'sv-ai' });
  const out = h('div', { class: 'sv-ai-result' });
  const status = h('p', { class: 'ui text-muted sv-ai-status m-0', 'aria-live': 'polite' });
  const btn = h('button', { type: 'button', class: 'btn btn-ghost sv-ai-btn' }, 'Generate with AI');
  const settingsLink = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'AI settings');

  // the settings form
  const who = (aiModel && aiCore.nameOf(aiModel.get(subjectId))) || 'the element';
  const settings = aiSettingsForm(status, h('span', {}, 'The AI rendering runs with your own AI provider. The prompt of the view and an outline of ', h('strong', {}, who),
    ' are sent from your browser to the provider; the costs go to your account there. Keys stay in this page unless you choose to remember them in this browser.'));
  const { form, fill, take } = settings;
  settingsLink.addEventListener('click', () => { if (form.hidden) fill(); form.hidden = !form.hidden; });

  panel.append(h('p', { class: 'ui m-0' }, h('span', { class: 'font-semibold' }, 'AI rendering '), h('span', { class: 'notation text-muted' }, view.ai.rendering)),
    h('details', { class: 'sv-ai-prompt ui' }, h('summary', {}, 'Prompt'), h('p', { class: 'm-0' }, view.ai.prompt)),
    out, ...(aiGenerate ? [form, h('div', { class: 'sv-ai-actions' }, btn, settingsLink), status]
      : files.length ? [] : [h('p', { class: 'ui text-muted sv-ai-note m-0' }, 'No rendering was made in advance for this view. Open your own files to generate one.')]));

  let req = null;
  const request = () => (req ||= aiCore.aiRequest(aiModel, view, subjectId));
  const cached = () => { if (!aiGenerate) return null; try { return JSON.parse(store.get(AI_CACHE + request().key) || 'null'); } catch { return null; } };
  const show = (c) => {
    out.replaceChildren(aiOutput(c.result, `Generated with ${c.model}${c.provider ? ' (' + c.provider + ')' : ''} on ${new Date(c.at).toLocaleString()} in this browser.`));
    btn.textContent = 'Generate again';
  };
  /** the rendering of the example, generated in advance (examples/views/<view>.svg or .md), if there is one */
  const showExample = async () => {
    if (live) return [liveOutput(view)];
    for (const [f, url] of files) {
      if (f.endsWith('.md')) {
        try { const r = await fetch(url); if (r.ok) { out.replaceChildren(aiOutput({ kind: 'markdown', text: await r.text() }, exampleNote())); return; } } catch { /* next */ }
        continue;
      }
      const ok = await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = url; });
      if (ok) { out.replaceChildren(h('div', { class: 'sv-ai-out' }, h('img', { class: 'sv-view-img', src: url, alt: 'Rendering of the view ' + (view.label || view.name) }), h('p', { class: 'ui text-muted sv-ai-note m-0' }, exampleNote()))); return; }
    }
  };
  card.addEventListener('toggle', () => {
    if (!card.open || !aiModel || out.childNodes.length) return;
    const c = cached();
    if (c) show(c); else void showExample();
  });
  // for a presentation of the views: the result in the browser
  card._aiCached = cached;

  /** the settings are complete for a call (a key unless the provider needs none, a model, an address) */
  const ready = (st) => (st.key || st.provider.keyless) && st.model && st.baseUrl;
  const openSettings = (msg) => {
    fill();
    form.hidden = false;
    settings.focus();
    status.textContent = msg;
  };

  /**
   * Generates the rendering with the settings st: a progress bar and progress messages (seconds, "thinking", characters
   * received) and, for text, the answer as it arrives. Returns true if a result was made.
   */
  let running = null;
  async function generate(st, signal) {
    const bar = h('progress', { class: 'sv-ai-progress', 'aria-label': 'AI rendering in progress' });
    const t0 = Date.now();
    let chars = 0, thinking = false, preview = '';
    const tick = () => {
      status.textContent = `Generating with ${st.model} (${st.provider.label}) · ${elapsed(t0)}`
        + (thinking ? ' · the model is thinking …' : chars ? ` · ${nf.format(chars)} characters received` : ' · waiting for the first words …');
    };
    const timer = setInterval(tick, 1000);
    tick();
    status.before(bar);
    btn.disabled = true;
    const ctl = new AbortController();
    running = { abort: () => ctl.abort() };
    const stop = () => ctl.abort();
    signal?.addEventListener('abort', stop);
    let lastPaint = 0;
    try {
      const text = await streamAI(st, request(), (p) => {
        chars = p.text.length; thinking = p.thinking; tick();
        // text: show the answer as it arrives (at most every 400 ms); a picture only when it is complete
        if (!/^\s*(<\?xml|<svg)/i.test(p.text) && Date.now() - lastPaint > 400) {
          lastPaint = Date.now();
          preview = p.text;
          out.replaceChildren(aiOutput({ kind: 'markdown', text: preview }, 'Arriving …'));
        }
      }, ctl.signal);
      const entry = { result: aiCore.aiResult(text), model: st.model, provider: st.provider.label, at: Date.now() };
      if (!entry.result.text) throw new Error('The answer was empty.');
      form.hidden = true;
      store.set(AI_CACHE + request().key, JSON.stringify(entry));
      show(entry);
      status.textContent = `Done in ${elapsed(t0)}.`;
      return true;
    } catch (e) {
      if (e?.name === 'AbortError') { status.textContent = 'Stopped.'; const c = cached(); if (c) show(c); else { out.replaceChildren(); void showExample(); } return false; }
      status.textContent = e.message;
      if (e.status === 401 || e.status === 403) { delete aiKeys[st.provider.id]; store.set(AI_SET + 'key.' + st.provider.id, ''); fill(st.provider.id); form.hidden = false; }
      throw e;
    } finally {
      clearInterval(timer);
      bar.remove();
      btn.disabled = false;
      running = null;
      signal?.removeEventListener('abort', stop);
    }
  }

  btn.addEventListener('click', async () => {
    if (!aiModel || running) return;
    const st = form.hidden ? aiSettings() : take();
    // before the first call: the settings, with what is sent where
    if (form.hidden && !ready(st)) { openSettings('Choose your AI provider and enter your key, then click Generate with AI.'); return; }
    if (!ready(st)) { status.textContent = st.model ? 'The API key is missing.' : 'The model is missing.'; return; }
    try { await generate(st); } catch { /* the message is shown */ }
  });

  if (aiGenerate) aiJobs.push({
    card, view,
    has: () => !!cached(),
    ready: () => ready(aiSettings()),
    openSettings: () => { card.open = true; openSettings('Choose your AI provider and enter your key, then click Generate all AI views again.'); card.scrollIntoView({ block: 'center' }); },
    run: (signal) => generate(aiSettings(), signal),
  });
  return panel;
}

/** A view: name, view definition, stakeholders and documentation; opened: what it exposes, its rendering if there is one, and for an AI view the AI panel */
function viewCard(view, subjectId) {
  const st = view.stakeholders;
  const card = h('details', { class: 'sv-view', id: 'sv-v-' + (aiCore ? aiCore.hashText(subjectId + ' ' + view.id) : view.name), 'data-stakeholders': ' ' + st.map((x) => x.name).join(' ') + ' ' },
    h('summary', { class: 'ui' },
      // the name to show (attribute name of the view); the view usage and its definition beside it
      h('span', { class: 'font-semibold' }, view.label || view.name),
      h('span', { class: 'notation text-muted' }, (view.label && view.label !== view.name ? ' ' + view.name : '') + typesText(view.definitions)),
      view.ai ? h('span', { class: 'sv-tag sv-ai-tag' }, 'AI') : null,
      st.length ? h('span', { class: 'text-muted sv-view-for' }, ' · for ' + st.map((x) => x.label).join(', ')) : null,
      // the documentation of the view, readable without opening it
      h('span', { class: 'sv-view-doc' }, view.doc || 'No documentation.')),
    h('div', { class: 'sv-view-body' },
      view.exposes.length ? h('p', { class: 'ui text-muted m-0' }, 'Exposes ', h('span', { class: 'notation' }, view.exposes.join(', '))) : null,
      h('p', { class: 'notation text-muted m-0' }, view.qualifiedName)));
  const body = card.querySelector('.sv-view-body');
  // a rendering of the example (examples/views/<name>.svg or .md), loaded when the view is opened; the next candidate if one is missing
  const files = view.ai && !hasExampleAI(subjectId) ? [] : view.renderings.map((f) => [f, renderingOf(f)]).filter(([, u]) => u);
  // an AI view shows one rendering, in its AI part: the result made in this browser, else the one of the example
  if (files.length && !(view.ai && subjectId)) {
    const slot = h('div', { class: 'sv-view-rendering' });
    body.append(slot);
    let loaded = false;
    const tryAt = async (i) => {
      if (i >= files.length) return;
      const [f, url] = files[i];
      if (f.endsWith('.md')) {
        try {
          const r = await fetch(url);
          if (!r.ok) throw new Error();
          slot.replaceChildren(aiOutput({ kind: 'markdown', text: await r.text() }, view.ai ? 'AI rendering of the example, generated in advance.' : ''));
        } catch { await tryAt(i + 1); }
        return;
      }
      const img = h('img', { class: 'sv-view-img', alt: 'Rendering of the view ' + view.name, hidden: true });
      img.addEventListener('load', () => { img.hidden = false; });
      img.addEventListener('error', () => { img.remove(); void tryAt(i + 1); });
      img.src = url;
      slot.replaceChildren(img);
    };
    card.addEventListener('toggle', () => { if (card.open && !loaded) { loaded = true; void tryAt(0); } });
  }
  // without a picture (a model of one's own): tables and texts are drawn from the model
  const live = !files.length && !view.ai && ['table', 'text', 'tree', 'interconnection'].includes(view.notation);
  if (live) {
    const slot = h('div', { class: 'sv-view-rendering' });
    body.append(slot);
    card.addEventListener('toggle', () => { if (card.open && !slot.firstChild) slot.append(liveOutput(view)); });
  }
  if (view.ai && subjectId) body.append(aiPanel(view, subjectId, card, files));
  card._view = view;
  /** What a presentation shows of the view: its AI result, else its rendering, else nothing (the presentation takes its section) */
  card._present = async () => {
    const c = view.ai ? card._aiCached?.() : null;
    if (c) return [aiOutput(c.result, `AI rendering, generated with ${c.model}${c.provider ? ' (' + c.provider + ')' : ''}.`)];
    for (const [f, url] of files) {
      if (f.endsWith('.md')) {
        try { const r = await fetch(url); if (r.ok) return [aiOutput({ kind: 'markdown', text: await r.text() })]; } catch { /* next */ }
        continue;
      }
      const ok = await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = url; });
      if (ok) return [h('img', { class: 'sv-view-img', src: url, alt: 'Rendering of the view ' + (view.label || view.name) })];
    }
    return [];
  };
  return card;
}

/** The lines of a text in a box: at most max lines of width characters, the rest cut with an ellipsis */
function wrapLines(text, width, max) {
  const lines = [''];
  for (const word of String(text || '').split(/\s+/).filter(Boolean)) {
    const w = word.length > width ? word.slice(0, width - 1) + '…' : word;
    const line = lines[lines.length - 1];
    if (!line) lines[lines.length - 1] = w;
    else if (line.length + w.length < width) lines[lines.length - 1] = line + ' ' + w;
    else lines.push(w);
  }
  if (lines.length > max) { lines.length = max; lines[max - 1] = lines[max - 1].slice(0, width - 2) + ' …'; }
  return lines.filter(Boolean);
}

/** A tree diagram from left to right: the rows (in tree order, with their depth) as boxes connected to their parents */
function treeDiagram({ rows, title }, view) {
  const W = 270, GAP = 44, ROW = 15, PAD = 8, RULE = 6, CHARS = 40;
  const roots = [], stack = [];
  for (const r of rows) {
    const node = { r, children: [] };
    stack.length = Math.min(stack.length, r.depth);
    (stack.length ? stack[stack.length - 1].children : roots).push(node);
    stack.push(node);
  }
  // several trees hang below the project
  const root = roots.length === 1 ? roots[0] : { r: { name: title, keywords: 'project' }, children: roots };
  let bottom = 0, deepest = 0;
  const nodes = [];
  const place = (node, depth) => {
    const { r } = node;
    const about = r.value || r.doc || '';
    node.lines = [
      { text: '«' + r.keywords + '»', cls: 'sv-tr-kw' },
      ...wrapLines(r.name + (r.type ? ' : ' + r.type : ''), CHARS - 4, 2).map((text) => ({ text, cls: 'sv-tr-name' })),
      ...wrapLines(about, CHARS, 3).map((text) => ({ text, cls: 'sv-tr-text' })),
    ];
    // the compartments below, each with its title and a line above it
    node.rules = [];
    for (const c of r.compartments || []) {
      node.rules.push(node.lines.length);
      node.lines.push({ text: c.title, cls: 'sv-tr-kw', middle: true },
        ...c.entries.map((e) => ({ text: e.length > CHARS ? e.slice(0, CHARS - 1) + '…' : e, cls: 'sv-tr-text', full: e })));
    }
    node.h = node.lines.length * ROW + 2 * PAD + node.rules.length * RULE;
    node.x = depth * (W + GAP) + 1;
    deepest = Math.max(deepest, depth);
    const top = bottom;
    for (const c of node.children) place(c, depth + 1);
    if (node.children.length) {
      const first = node.children[0], last = node.children[node.children.length - 1];
      node.y = Math.max(top, (first.y + first.h / 2 + last.y + last.h / 2) / 2 - node.h / 2);
    } else node.y = top + 1;
    bottom = Math.max(bottom, node.y + node.h + 12);
    nodes.push(node);
  };
  place(root, 0);
  const width = (deepest + 1) * (W + GAP) - GAP + 2;
  return s('svg', { class: 'sv-tree', viewBox: `0 0 ${width} ${bottom}`, width, height: bottom, role: 'img', 'aria-label': 'Tree diagram of the view ' + (view.label || view.name) },
    nodes.flatMap((n) => n.children.map((c) => {
      const y1 = n.y + n.h / 2, y2 = c.y + c.h / 2, mid = n.x + W + GAP / 2;
      return s('path', { class: 'sv-tr-line', d: `M ${n.x + W} ${y1} H ${mid} V ${y2} H ${c.x}` });
    })),
    nodes.map((n) => s('g', {},
      s('title', {}, [n.r.name, n.r.value || n.r.doc].filter(Boolean).join('\n')),
      s('rect', { class: 'sv-tr-box', x: n.x, y: n.y, width: W, height: n.h, rx: 4 }),
      n.rules.map((at, k) => s('path', { class: 'sv-tr-line', d: `M ${n.x} ${n.y + PAD + at * ROW + k * RULE + 2} h ${W}` })),
      n.lines.map((l, i) => {
        const y = n.y + PAD + (i + 1) * ROW - 4 + n.rules.filter((at) => at <= i).length * RULE;
        // an entry that is cut shows in full in its tooltip
        return s('text', { class: l.cls, x: l.middle ? n.x + W / 2 : n.x + PAD, y, 'text-anchor': l.middle ? 'middle' : 'start' },
          l.full && l.full !== l.text ? s('title', {}, l.full) : null, l.text);
      }))));
}

/**
 * An interconnection diagram: the actors on the left, the parts of the context on the right, building blocks stacked inside
 * their part. Lines are orthogonal and cross no box of the same level: a port of a part connects straight to a building block
 * inside it (on its left), building blocks connect with each other on their right, each connection in its own lane.
 */
function interconnectionDiagram({ actors, parts, connections }, view) {
  const LEAF = 250, SLOT = 16, HEAD = 44, GAP = 18, IN = 120, LANE = 12;
  const index = new Map();
  const walk = (n, parent, actor) => {
    const b = { n, parent, actor, children: [], ends: { l: [], r: [] } };
    index.set(n.id, b);
    b.children = n.children.map((c) => walk(c, b, false));
    return b;
  };
  const top = { children: [], ends: { l: [], r: [] } };
  top.children = parts.map((p) => walk(p, top, false));
  const left = actors.map((a) => walk(a, null, true));
  const chain = (b) => { const out = []; for (let x = b; x && x !== top; x = x.parent) out.push(x); return out; };
  const lanes = new Map();   // container -> number of lanes in its right gutter
  let outer = 0;             // lanes between the actors and the parts
  const end = (box, side, port) => {
    // a named port is one point for all its connections; each connection without a port gets its own
    let e = port ? box.ends[side].find((x) => x.port === port) : null;
    if (!e) box.ends[side].push(e = { box, port, y: null, via: null });
    return e;
  };
  const wires = [];
  for (const c of connections) {
    let a = index.get(c.from.node), b = index.get(c.to.node), pa = c.from.port, pb = c.to.port;
    if (!a || !b) continue;
    if (b.actor || chain(a).includes(b)) { [a, b] = [b, a]; [pa, pb] = [pb, pa]; }
    const w = { c };
    if (a.actor && b.actor) { Object.assign(w, { kind: 'actors', a: end(a, 'l', pa), b: end(b, 'l', pb) }); } else if (a.actor) {
      Object.assign(w, { kind: 'in', a: end(a, 'r', pa), b: end(b, 'l', pb), lane: outer++ });
    } else if (chain(b).includes(a) && a !== b) {
      Object.assign(w, { kind: 'delegate', a: end(a, 'l', pa), b: end(b, 'l', pb) });
      w.a.via = w.a.via || w.b;
    } else {
      // the nearest container of both ends
      const ca = chain(a), common = chain(b).slice(1).find((x) => ca.slice(1).includes(x)) || top;
      const lane = lanes.get(common) || 0;
      lanes.set(common, lane + 1);
      Object.assign(w, { kind: 'side', a: end(a, 'r', pa), b: end(b, 'r', pb), common, lane });
    }
    wires.push(w);
  }
  // sizes, from the inside out
  const size = (b) => {
    b.children.forEach(size);
    const free = (side) => b.ends[side].filter((e) => !e.via).length;
    const slots = Math.max(free('l'), free('r'));
    if (!b.children.length) { b.w = LEAF; b.h = HEAD + slots * SLOT + 16; return; }
    b.head = HEAD + slots * SLOT + 8;
    b.w = IN + Math.max(...b.children.map((c) => c.w)) + 24 + (lanes.get(b) || 0) * LANE;
    b.h = b.head + b.children.reduce((s0, c) => s0 + c.h + GAP, 0);
  };
  top.children.forEach(size);
  left.forEach(size);
  const place = (b, x, y) => {
    b.x = x; b.y = y;
    let i = { l: 0, r: 0 };
    for (const side of ['l', 'r']) for (const e of b.ends[side]) if (!e.via) e.y = y + HEAD + i[side]++ * SLOT + (b.actor ? 0 : 7);
    let cy = y + (b.head || 0);
    for (const c of b.children) { place(c, x + IN, cy); cy += c.h + GAP; }
    for (const side of ['l', 'r']) for (const e of b.ends[side]) if (e.via) e.y = e.via.y;
  };
  const leftWidth = left.length ? LEAF + 60 + outer * LANE : 0;
  let y = 1;
  for (const b of top.children) { place(b, 1 + leftWidth, y); y += b.h + GAP; }
  const height = y;
  // each actor near what it connects to
  const target = (b) => { const ys = wires.filter((w) => w.a.box === b && w.kind === 'in').map((w) => w.b.via?.y ?? 0); return ys.length ? Math.min(...ys) : 0; };
  let ay = 1;
  for (const b of left) { place(b, 1, ay); }
  left.sort((p, q) => target(p) - target(q));
  for (const b of left) { place(b, 1, ay); ay += b.h + GAP; }
  for (const b of top.children) place(b, b.x, b.y);
  // the ports for the actors in the order of the actors, and lanes that keep the lines from crossing where possible
  const incoming = wires.filter((w) => w.kind === 'in').sort((p, q) => p.a.y - q.a.y);
  for (const box of new Set(incoming.map((w) => w.b.box))) {
    const mine = [...new Set(incoming.filter((w) => w.b.box === box && !w.b.via).map((w) => w.b))];
    const ys = mine.map((e) => e.y).sort((p, q) => p - q);
    mine.forEach((e, i) => { e.y = ys[i]; });
  }
  [...incoming.filter((w) => w.b.y <= w.a.y), ...incoming.filter((w) => w.b.y > w.a.y).reverse()].forEach((w, i) => { w.lane = i; });
  const right = (b) => b.x + (b.w || 0);
  const topRight = Math.max(0, ...top.children.map(right)) + 16;
  const width = topRight + (lanes.get(top) || 0) * LANE + 8;
  const total = Math.max(height, ay);
  const path = (w) => {
    const { a, b } = w;
    if (w.kind === 'delegate') return `M ${a.box.x} ${a.y} H ${b.box.x}` + (a.y === b.y ? '' : ` M ${a.box.x} ${a.y} H ${a.box.x + 8 + 6 * (a.box.ends.l.indexOf(a) % 4)} V ${b.y} H ${b.box.x}`);
    if (w.kind === 'in') return `M ${right(a.box)} ${a.y} H ${right(a.box) + 40 + w.lane * LANE} V ${b.y} H ${b.box.x}`;
    if (w.kind === 'actors') return `M ${a.box.x} ${a.y} H 0 V ${b.y} H ${b.box.x}`;
    const inner = w.common.children.map(right);
    const x = (w.common === top ? topRight : Math.max(...inner) + 14) + w.lane * LANE;
    return `M ${right(a.box)} ${a.y} H ${x} V ${b.y} H ${right(b.box)}`;
  };
  const boxes = [...index.values()].sort((p, q) => chain(p).length - chain(q).length);
  const clipTo = (text, n) => (text.length > n ? text.slice(0, n - 1) + '…' : text);
  return s('svg', { class: 'sv-tree sv-ic', viewBox: `0 0 ${width} ${total}`, width, height: total, role: 'img', 'aria-label': 'Interconnection diagram of the view ' + (view.label || view.name) },
    boxes.map((b) => {
      const label = b.n.name + (b.n.type ? ' : ' + b.n.type : '');
      return s('g', {}, s('title', {}, label),
        s('rect', { class: 'sv-tr-box', x: b.x, y: b.y, width: b.w, height: b.h, rx: 6 }),
        s('text', { class: 'sv-tr-kw', x: b.x + b.w / 2, y: b.y + 14, 'text-anchor': 'middle' }, '«' + b.n.keywords + '»'),
        s('text', { class: 'sv-tr-name', x: b.x + b.w / 2, y: b.y + 30, 'text-anchor': 'middle' }, clipTo(label, Math.floor(b.w / 7.2))));
    }),
    wires.map((w) => s('g', {}, s('title', {}, [w.c.name, w.c.type].filter(Boolean).join(' : ') || 'connection'),
      s('path', { class: 'sv-ic-line', d: path(w) }))),
    boxes.flatMap((b) => ['l', 'r'].flatMap((side) => b.ends[side].map((e) => {
      const x = side === 'l' ? b.x : right(b);
      return s('g', {}, s('title', {}, e.port || b.n.name),
        s('rect', { class: 'sv-ic-port', x: x - 3, y: e.y - 3, width: 6, height: 6 }),
        e.port ? s('text', { class: 'sv-ic-label', x: side === 'l' ? x + 6 : x - 6, y: e.y - 3, 'text-anchor': side === 'l' ? 'start' : 'end' }, clipTo(e.port, 18)) : null);
    }))));
}

/** A table, textual, tree or interconnection view drawn from the model of the shown project */
function liveOutput(view) {
  const content = aiCore.viewContent(aiModel, view.id, aiProject);
  if (!content?.rows.length) return h('p', { class: 'ui text-muted m-0' }, 'The model has no elements for this view yet.');
  const { rows } = content;
  const note = content.truncated ? h('p', { class: 'ui text-muted m-0' }, `Only the first ${rows.length} elements are shown.`) : null;
  if (content.notation === 'text') {
    return h('div', {}, rows.map((r) => h('div', {}, h('p', { class: 'font-semibold m-0' }, r.name), r.doc ? h('p', { class: 'm-0' }, r.doc) : null)), note);
  }
  if (content.notation === 'interconnection') return h('div', { class: 'sv-live' }, interconnectionDiagram(content.diagram, view));
  if (content.notation === 'tree') return h('div', { class: 'sv-live' }, treeDiagram(content, view), note);
  const spaced = (k) => { const t = k === 'name' ? 'full name' : k.replace(/(?<=[a-z0-9])(?=[A-Z])/g, ' ').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const column = (title, get, cls) => (rows.some(get) ? [{ title, get, cls }] : []);
  const attributes = [...new Set(rows.flatMap((r) => Object.keys(r.values)))];
  const columns = [
    ...column('ID', (r) => r.shortName),
    { title: 'Name', get: (r) => r.name },
    ...column('Type', (r) => r.type),
    ...column('From', (r) => r.from),
    ...column('To', (r) => r.to),
    ...attributes.map((k) => ({ title: spaced(k), get: (r) => r.values[k] || '', cls: 'sv-text' })),
    ...column('Stakeholders', (r) => r.stakeholders),
    ...column('Description', (r) => r.doc, 'sv-text'),
  ];
  return h('div', { class: 'sv-live' },
    h('table', { class: 'sv-table' },
      h('thead', {}, h('tr', {}, columns.map((c) => h('th', {}, c.title)))),
      h('tbody', {}, rows.map((r) => h('tr', {}, columns.map((c) => h('td', {
        class: c.cls || '', style: c.title === 'Name' && r.depth ? `padding-left:${0.5 + r.depth}rem` : null,
      }, c.get(r))))))),
    note);
}

/** The views of an element: one card per view, without a heading; nothing if the element has no views */
function viewsBlock(views, subjectId) {
  return views?.length ? h('div', { class: 'sv-views sv-view-list' }, views.map((v) => viewCard(v, subjectId))) : null;
}

const facts = (label, list) => (list?.length
  ? h('p', { class: 'ui m-0' }, h('span', { class: 'font-semibold' }, label + ' (' + list.length + '): '),
    list.map((x, i) => [i ? ', ' : '', x.name, x.types?.length ? h('span', { class: 'notation text-muted' }, ' : ' + x.types.join(', ')) : null]))
  : null);

/** The levels of capabilities and competencies, lowest first: number, name (as in the library), meaning */
const CAPABILITY_SCALE = [
  [0, 'incomplete', 'does not reliably achieve its purpose'],
  [1, 'performed', 'achieves its purpose'],
  [2, 'managed', 'is planned and controlled'],
  [3, 'established', 'follows a defined way of working'],
  [4, 'predictable', 'delivers results within known limits'],
  [5, 'innovating', 'is improved continuously'],
];
const COMPETENCY_SCALE = [
  [1, 'basic', 'knows the concepts and can follow the work of others'],
  [2, 'assisted', 'does the work with help'],
  [3, 'independent', 'does the work alone, also in new situations'],
  [4, 'guiding', 'leads and teaches others'],
];

/** 'droneVerificationCapability' → 'Drone Verification' */
const readable = (name) => (name || '').replace(/(?:Capability|Competency)$/, '').split(/(SysML|SYSMOD|MBSE)/)
  .map((x, i) => (i % 2 ? x : x.replace(/([a-z0-9])([A-Z])/g, '$1 $2'))).filter(Boolean).join(' ').replace(/^./, (c) => c.toUpperCase()).replace(/ (And|Or) /g, (w) => w.toLowerCase());

/** A level as number and name, e.g. '2 managed' */
const levelText = (scale, name) => { const l = scale.find((x) => x[1] === name); return l ? `${l[0]} ${l[1]}` : '–'; };

const scaleNote = (title, scale) => h('div', { class: 'sv-scale ui' },
  h('p', { class: 'm-0 font-semibold' }, title),
  h('ul', {}, scale.map(([n, name, meaning]) => h('li', {}, h('strong', {}, `${n} ${name}`), ': ' + meaning))));

const gapTable = (head, rows) => h('div', { class: 'overflow-x-auto' }, h('table', { class: 'sv-cap-table ui' },
  h('thead', {}, h('tr', {}, head.map((x) => h('th', { scope: 'col' }, x)))),
  h('tbody', {}, rows.map(([first, ...rest]) => h('tr', {}, h('th', { scope: 'row' }, first), rest.map((x) => h('td', {}, x)))))));

/** Maturity of a capability or competency: zero, low, middle, high */
const maturityText = (m) => m || '–';

/** What the levels mean and how to observe it, for the rows that declare it */
const describedRows = (rows, name) => {
  const list = rows.filter((r) => r.indicator || r.levelDescription);
  return list.length ? h('details', { class: 'sv-details ui' }, h('summary', {}, `Indicators and meaning of the levels (${list.length})`),
    h('ul', { class: 'sv-todos' }, list.map((r) => h('li', {}, h('strong', {}, name(r)),
      r.indicator ? [' – Indicator: ' + r.indicator] : null, r.levelDescription ? [' Levels: ' + r.levelDescription] : null)))) : null;
};

const missing = (r) => (r.gap === null ? h('span', { class: 'text-muted' }, 'not rated') : r.gap ? h('strong', {}, `${r.gap} level${r.gap === 1 ? '' : 's'}`) : 'nothing');

/**
 * What to do about the gaps, one entry per capability or role competency, the most urgent first:
 * { who, todo: [sentence], priority, rules: [rule id] }
 */
function todos(c, type) {
  const list = new Map();
  const add = (key, who, sentence, rule, priority = null, urgent = true) => {
    const t = list.get(key) || { who, todo: [], rules: [], priority: null, urgent: false };
    t.todo.push(sentence); t.rules.push(rule); t.priority = priority ?? t.priority; t.urgent ||= urgent;
    list.set(key, t);
  };
  for (const g of c.gaps.filter((x) => x.type === type)) {
    const cap = c.capabilities.find((x) => x.name === g.subject);
    const comp = c.competencies.find((x) => `${x.role}.${x.name}` === g.subject);
    if (g.rule === 'CAP-001') add(g.subject, readable(g.subject), 'give it to an organization unit', g.rule);
    else if (g.rule === 'CAP-002') add(g.subject, readable(g.subject), 'add a step of the methodology that supports it', g.rule);
    else if (g.rule === 'CAP-003') add(g.subject, readable(g.subject), !cap?.current && !cap?.target ? 'rate its level today and the level needed' : !cap.current ? 'rate its level today' : 'set the level needed', g.rule, null, false);
    else if (g.rule === 'CAP-004') add(g.subject, readable(g.subject), `raise it from ${cap.current} to ${cap.target}`, g.rule, g.priority);
    else if (g.rule === 'CAP-005') add(g.subject, readable(g.subject), 'add it to the environment: a step requires it', g.rule);
    else if (g.rule === 'COMP-001') add(g.subject, g.subject, `no role has it, but the capability ${readable(c.capabilities.find((x) => x.id === g.id)?.name)} needs it: add it to a role`, g.rule);
    else if (g.rule === 'COMP-002') add(g.subject, `${readable(comp.role)}: ${comp.kind}`, 'rate the level of the people today', g.rule, null, false);
    else if (g.rule === 'COMP-003') add(g.subject, `${readable(comp.role)}: ${comp.kind}`, `train from ${comp.current} to ${comp.required}`, g.rule, g.priority);
  }
  return [...list.values()].sort((a, b) => (b.urgent - a.urgent) || ((a.priority ?? 999) - (b.priority ?? 999)));
}

function todoList(c, type) {
  const items = todos(c, type);
  if (!items.length) return h('p', { class: 'ui m-0' }, 'Nothing to do.');
  return [h('h4', { class: 'ui sv-todo-h' }, 'To do'),
    h('ul', { class: 'sv-todos ui' }, items.map((t) => h('li', { title: 'Rule ' + t.rules.join(', ') },
      h('strong', {}, t.who), ' – ' + t.todo.join('; ') + '.',
      t.priority ? h('span', { class: 'sv-tag' }, 'priority ' + t.priority) : null)))];
}

function capabilityPanel(c) {
  return [
    h('p', { class: 'ui m-0' }, 'What the organization can achieve with its people, processes and tools.'),
    gapTable(['Capability', 'Organization unit', 'Supported by step', 'Maturity', 'Level today', 'Level needed', 'Missing'], c.capabilities.map((r) => [
      h('span', { title: r.name + (r.kind ? ' : ' + r.kind : '') }, readable(r.name)), r.units.map(readable).join(', ') || '–', r.contributors.map(readable).join(', ') || '–',
      maturityText(r.maturity), levelText(CAPABILITY_SCALE, r.current), levelText(CAPABILITY_SCALE, r.target), missing(r)])),
    describedRows(c.capabilities, (r) => readable(r.name)),
    scaleNote('Capability levels: how well the organization masters a capability (0 lowest, 5 highest)', CAPABILITY_SCALE),
    todoList(c, 'capability'),
  ];
}

function competencyPanel(c) {
  const open = c.unleveled || [];
  const byRole = new Map();
  for (const o of open) byRole.set(o.role, [...(byRole.get(o.role) || []), readable(o.name)]);
  return [
    h('p', { class: 'ui m-0' }, 'What the people in a role must know and be able to do.'),
    c.competencies.length ? gapTable(['Role', 'Competency', 'Maturity', 'Level today', 'Level needed', 'Missing'], c.competencies.map((r) => [
      readable(r.role), r.kind, maturityText(r.maturity), levelText(COMPETENCY_SCALE, r.current), levelText(COMPETENCY_SCALE, r.required), missing(r)])) : null,
    describedRows(c.competencies, (r) => `${readable(r.role)}: ${r.kind}`),
    scaleNote('Competency levels: how well a person masters a competency (1 lowest, 4 highest)', COMPETENCY_SCALE),
    todoList(c, 'competency'),
    open.length ? h('details', { class: 'sv-details ui' },
      h('summary', {}, `Not in the table: ${open.length} competencies without a needed level`),
      h('ul', { class: 'sv-todos' }, [...byRole].map(([role, names]) => h('li', {}, h('strong', {}, readable(role)), ' – ' + names.join(', '))))) : null,
  ];
}

/** Shows the panel of the environment that holds el, if it is closed */
function revealInEnvironment(el) {
  const panel = el.closest('.sv-env-panel[hidden]');
  if (panel) panel.closest('.sv-env').querySelector(`[aria-controls="${panel.id}"]`)?.click();
}

/**
 * The MBSE environment, kept short: its name, one line of links, each of which opens its details below, and the cards of the
 * views of the environment (the other views are reached through the SYSMOD Map).
 */
function environmentSection(e) {
  const m = e.methodology;
  const c = e.capabilities?.used ? e.capabilities : null;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const gapCount = (type) => { const n = todos(c, type).filter((t) => t.urgent).length; return n ? plural(n, 'gap') : 'no gaps'; };
  const line = (label, x) => (x ? h('p', { class: 'ui m-0' }, h('span', { class: 'font-semibold' }, label + ': '), x.name, h('span', { class: 'notation text-muted' }, typesText(x.types))) : null);
  const items = [
    ['about', 'About', [e.qualifiedName ? h('p', { class: 'notation text-muted m-0' }, e.qualifiedName) : null, e.doc ? paras(e.doc, 'sv-purpose') : null, line('Methodology', m), line('Root product', e.rootProduct)]],
    e.tools?.length && ['tools', plural(e.tools.length, 'tool'), facts('Tools', e.tools)],
    e.roles?.length && ['roles', plural(e.roles.length, 'role'), facts('Roles', e.roles)],
    e.orgUnits?.length && ['units', plural(e.orgUnits.length, 'organization unit'), facts('Organization units', e.orgUnits)],
    c && ['capabilities', `Capabilities: ${gapCount('capability')}`, capabilityPanel(c)],
    c && ['competencies', `Competencies: ${gapCount('competency')}`, competencyPanel(c)],
  ].filter(Boolean);
  const panels = items.map(([key, label, body]) => h('div', { class: 'sv-env-panel', id: 'sv-env-' + key, role: 'region', 'aria-label': label, hidden: true }, body));
  const links = items.map(([key, label], i) => {
    const b = h('button', { type: 'button', class: 'sv-env-link ui', 'aria-expanded': 'false', 'aria-controls': 'sv-env-' + key }, label);
    b.addEventListener('click', () => {
      const open = panels[i].hidden;
      panels.forEach((p, j) => { p.hidden = !(open && i === j); });
      links.forEach((l, j) => l.setAttribute('aria-expanded', String(open && i === j)));
    });
    return b;
  });
  return h('section', { class: 'sv-env', id: 'sv-env', 'aria-labelledby': 'sv-env-h' },
    h('p', { class: 'stereo m-0' }, 'MBSE environment'),
    h('h2', { id: 'sv-env-h', class: 'sv-env-name m-0' }, e.name),
    h('div', { class: 'sv-env-links' }, links),
    panels,
    // the views of the environment, as cards like those of the other sections
    viewsBlock(e.views, e.id));
}

/** The artifacts below the SYSMOD Map Navigator, in this order: the brownfield system first, then the problem space, then the solution space */
const ARTIFACT_ORDER = ['BFAC', 'PS', 'STAKE', 'NE', 'RE', 'UC', 'SIC', 'SC', 'FUC', 'LAC', 'PAC'];

/**
 * All sections of a project: the SYSMOD Map Navigator, then one section per artifact that shows only the views of the
 * artifact (render adds them; see readArtifacts).
 */
function projectSections(v) {
  currentProject = v.name || '';
  return [mapSection(v), ...ARTIFACT_ORDER.filter(shown).map((k) => section(targetOf(k), LABEL[k], empty('No views of this artifact in the SYSMOD library.')))];
}

/** Adds the views of the artifacts (the products of the SYSMOD steps) to the sections the SYSMOD Map Navigator leads to; a hidden artifact has no section */
function addArtifactViews(holder, v) {
  for (const [k, a] of Object.entries(v.artifacts || {})) {
    const sec = holder.querySelector('#' + targetOf(k));
    const at = sec && (sec.querySelector(':scope > .sv-for') || sec.querySelector(':scope > h3'));
    if (!at || !a.views.length) continue;
    sec.querySelector(':scope > .sv-empty')?.remove();
    at.after(viewsBlock(a.views, a.subjectId));
  }
}

// ---------- the documentation bar: all views at a glance, and all AI views generated in one go ----------

/**
 * A presentation of selected views in a new tab: a title page with the agenda, then one page per view with its name, view
 * definition, stakeholders and documentation, and what it shows: its AI result, its rendering, or the content of its section
 * in the viewer (e.g. the SYSMOD Map Navigator, the stakeholder table, the context diagram). Arrow keys and Page Up/Down move
 * between the pages; printing gives one page per view.
 */
async function presentViews(cards, v, audience, root) {
  if (!cards.length) return;
  const w = window.open('', '_blank');
  if (!w) { alert('The browser blocked the new tab. Allow pop-ups for this page and try again.'); return; }
  const project = v?.name || currentProject || 'SYSMOD project';
  const d = w.document;
  d.title = `${project}${audience ? ' · for ' + audience : ''} · SYSMOD views`;
  d.documentElement.lang = document.documentElement.lang || 'en';
  d.documentElement.className = document.documentElement.className;
  for (const a of document.documentElement.attributes) if (a.name.startsWith('data-')) d.documentElement.setAttribute(a.name, a.value);
  for (const n of document.querySelectorAll('link[rel="stylesheet"], style, meta[name="color-scheme"]')) d.head.append(d.importNode(n, true));
  const meta = d.createElement('meta'); meta.setAttribute('charset', 'utf-8'); d.head.prepend(meta);
  d.body.className = 'sv-present';
  d.body.append(d.importNode(h('p', { class: 'ui text-muted sv-slide-wait' }, 'Preparing the views …'), true));

  // the section of the viewer that shows a view definition (SECTION_VIEWS), else the block the card is in
  const sections = v?.viewStakeholders?.sections || {};
  const sectionOf = (view) => {
    for (const [id, info] of Object.entries(sections)) if (view.definitions.some((dn) => info.views.includes(dn))) { const el = root.querySelector('#' + id); if (el) return el; }
    return null;
  };
  const contentOf = async (card) => {
    const shown = await card._present();
    if (shown.length) return shown;
    const view = card._view;
    const hint = (text) => h('p', { class: 'ui sv-slide-hint' }, text);
    const noAI = view.ai ? [hint(aiGenerate ? 'There is no AI view yet. Generate it in the viewer (open the view, then "Generate with AI") and present the views again.' : 'No rendering was made in advance for this view.')] : [];
    const nothing = view.ai ? noAI : [hint('There is nothing to show for this view: the viewer has no rendering and no content for it.')];
    const host = sectionOf(view) || card.closest('section, header');
    if (!host) return nothing;
    const clone = host.cloneNode(true);
    clone.querySelectorAll('.sv-views, .sv-for, h2, h3, .sv-origin, .sv-filter, details.sv-details, .sv-doc, p.mb-3').forEach((n) => n.remove());
    clone.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    clone.querySelectorAll('[hidden]').forEach((n) => n.removeAttribute('hidden'));
    clone.querySelectorAll('details').forEach((n) => { n.open = true; });
    if (!clone.textContent.trim() && !clone.querySelector('img, svg, table')) return nothing;
    return [...noAI, ...clone.childNodes];
  };

  const date = new Date().toLocaleDateString(undefined, { dateStyle: 'long' });
  const slides = [h('section', { class: 'sv-slide sv-slide-title', id: 'sv-slide-0' },
    h('p', { class: 'stereo m-0' }, 'SYSMOD project'),
    h('h1', { class: 'display' }, project),
    audience ? h('p', { class: 'sv-slide-for' }, 'Views for ' + audience) : null,
    h('ol', { class: 'sv-slide-agenda' }, cards.map((c, i) => h('li', {}, h('a', { href: '#sv-slide-' + (i + 1) }, c._view.name)))),
    h('p', { class: 'ui text-muted' }, `${date} · from the SYSMOD viewer`))];
  for (const [i, c] of cards.entries()) {
    const view = c._view;
    slides.push(h('section', { class: 'sv-slide', id: 'sv-slide-' + (i + 1) },
      h('header', { class: 'sv-slide-head' },
        h('p', { class: 'ui text-muted m-0' }, `${i + 1} / ${cards.length} · `, h('a', { href: '#sv-slide-0' }, '↑ Contents')),
        h('h2', { class: 'display m-0' }, view.name),
        h('p', { class: 'notation text-muted m-0' }, when(view.label && view.label !== view.name, view.label) + typesText(view.definitions)
          + (view.stakeholders.length ? ' · for ' + view.stakeholders.map((x) => x.label).join(', ') : ''))),
      view.doc ? h('p', { class: 'sv-slide-doc' }, view.doc) : null,
      h('div', { class: 'sv-slide-body' }, await contentOf(c))));
  }
  d.body.replaceChildren(backButton(w), ...slides.map((n) => d.importNode(n, true)));
  // the contents and "↑ Contents" scroll within the tab: the address of the tab is that of the viewer, so following the
  // link would load the viewer
  for (const a of d.querySelectorAll('a[href^="#sv-slide-"]')) {
    a.addEventListener('click', (e) => { e.preventDefault(); d.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ block: 'start' }); });
  }
  // move between the pages with the keyboard
  const pages = () => [...d.querySelectorAll('.sv-slide')];
  const current = () => { const y = w.scrollY + 10; let k = 0; pages().forEach((p, i) => { if (p.offsetTop <= y) k = i; }); return k; };
  d.addEventListener('keydown', (e) => {
    const step = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const ps = pages();
    ps[Math.max(0, Math.min(ps.length - 1, current() + step))]?.scrollIntoView({ block: 'start' });
  });
}

/**
 * The bar at the top of the project: a table of contents of all views (by section), open or close all views, and
 * "Generate all AI views" with a progress bar that goes through the AI views one after the other (those without a result
 * in the browser, or all of them). Built after the views are in the page (root).
 */
function docBar(root, v) {
  const cards = [...root.querySelectorAll('.sv-view')];
  if (!cards.length) return null;
  // the AI views in the order of the page
  const jobs = aiJobs.filter((j) => root.contains(j.card)).sort((a, b) => (a.card.compareDocumentPosition(b.card) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const status = h('span', { class: 'sv-doc-status', 'aria-live': 'polite' });
  const bar = h('progress', { class: 'sv-doc-progress', max: 1, value: 0, hidden: true, 'aria-label': 'Progress of the AI views' });
  const genBtn = h('button', { type: 'button', class: 'btn btn-ghost sv-doc-btn' }, `Generate all AI views (${jobs.length})`);
  const stopBtn = h('button', { type: 'button', class: 'sv-ai-link ui', hidden: true }, 'Stop');
  const again = h('input', { type: 'checkbox' });
  const againLabel = h('label', { class: 'sv-ai-check' }, again, ' also those generated before');
  // the AI settings, the same as in each AI view
  const settings = aiSettingsForm(status, 'Generate all AI views runs with your own AI provider. For each AI view, its prompt and an outline of the element it is shown for are sent from your browser to the provider; the costs go to your account there. Keys stay in this page unless you choose to remember them in this browser.');
  const settingsLink = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'AI settings');
  settingsLink.addEventListener('click', () => { if (settings.form.hidden) settings.fill(); settings.form.hidden = !settings.form.hidden; });
  const openAll = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'Open all views');
  const closeAll = h('button', { type: 'button', class: 'sv-ai-link ui' }, 'Close all views');
  openAll.addEventListener('click', () => { for (const c of cards) if (!c.hidden) c.open = true; });
  closeAll.addEventListener('click', () => { for (const c of cards) c.open = false; });

  // the contents: the views grouped by the heading of their section
  const groups = new Map();
  for (const c of cards) {
    const sec = c.closest('section, header');
    const head = sec?.querySelector('h2, h3')?.textContent?.trim() || 'Views';
    if (!groups.has(head)) groups.set(head, []);
    groups.get(head).push(c);
  }
  const go = (c) => (e) => { e.preventDefault(); revealInEnvironment(c); c.open = true; c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  // a check box per view and per section: the selection for a presentation
  const boxes = new Map();
  const count = h('span', { class: 'sv-doc-count text-muted' });
  const present = h('button', { type: 'button', class: 'btn btn-ghost sv-doc-btn' }, 'Present the selected views');
  const sync = () => {
    const n = [...boxes.values()].filter((b) => b.checked).length;
    count.textContent = `${n} of ${cards.length} selected`;
    present.disabled = !n;
    for (const g of groupBoxes) { const bs = g.cards.map((c) => boxes.get(c)); g.box.checked = bs.every((b) => b.checked); g.box.indeterminate = !g.box.checked && bs.some((b) => b.checked); }
  };
  const groupBoxes = [];
  const contents = h('details', { class: 'sv-doc-toc ui' }, h('summary', {}, `Contents: ${cards.length} views`),
    h('ul', {}, [...groups].map(([head, cs]) => {
      const gbox = h('input', { type: 'checkbox', 'aria-label': 'Select the views of ' + head });
      groupBoxes.push({ box: gbox, cards: cs });
      gbox.addEventListener('change', () => { for (const c of cs) boxes.get(c).checked = gbox.checked; sync(); });
      return h('li', {}, h('label', { class: 'sv-doc-pick' }, gbox, h('span', { class: 'font-semibold' }, head)),
        h('ul', {}, cs.map((c) => {
          const box = h('input', { type: 'checkbox', 'aria-label': 'Select ' + (c._view?.label || c.id) });
          box.addEventListener('change', sync);
          boxes.set(c, box);
          return h('li', {}, box, ' ', h('a', { href: '#' + c.id, onclick: go(c) }, c._view?.label || c.querySelector('summary .font-semibold')?.textContent || c.id),
            c._view?.ai ? h('span', { class: 'sv-tag sv-ai-tag' }, 'AI') : null);
        })));
    })));
  // quick selections: all, none, the views for a stakeholder
  const setAll = (fit) => { for (const [c, b] of boxes) b.checked = fit(c); sync(); };
  const forSel = h('select', { class: 'sv-filter-select', 'aria-label': 'Select the views for a stakeholder' },
    h('option', { value: '' }, 'the views for …'),
    (v?.viewStakeholders?.stakeholders || []).map((st) => h('option', { value: st.name }, st.label)));
  forSel.addEventListener('change', () => { if (forSel.value) setAll((c) => c.dataset.stakeholders.includes(' ' + forSel.value + ' ')); });
  const pickRow = h('div', { class: 'sv-doc-row sv-doc-picks' }, 'Select ',
    h('button', { type: 'button', class: 'sv-ai-link ui', onclick: () => { forSel.value = ''; setAll(() => true); } }, 'all'),
    h('button', { type: 'button', class: 'sv-ai-link ui', onclick: () => { forSel.value = ''; setAll(() => false); } }, 'none'),
    forSel, count, present);
  contents.querySelector('summary').after(pickRow);
  present.addEventListener('click', () => presentViews(cards.filter((c) => boxes.get(c).checked), v, forSel.value && forSel.selectedOptions[0]?.textContent, root));
  sync();

  let ctl = null;
  stopBtn.addEventListener('click', () => ctl?.abort());
  genBtn.addEventListener('click', async () => {
    if (ctl) return;
    const visible = jobs.filter((j) => !j.card.hidden);
    const todo = again.checked ? visible : visible.filter((j) => !j.has());
    if (!todo.length) { status.textContent = 'All AI views have a result in this browser. Tick "also those generated before" to make them again.'; return; }
    if (!settings.form.hidden) settings.take();
    if (!todo[0].ready()) { settings.fill(); settings.form.hidden = false; settings.focus(); status.textContent = 'First choose your AI provider and enter your key, then click Generate all AI views again.'; return; }
    settings.form.hidden = true;
    ctl = new AbortController();
    genBtn.disabled = true; stopBtn.hidden = false; bar.hidden = false; bar.max = todo.length; bar.value = 0;
    let ok = 0, failed = 0;
    for (let i = 0; i < todo.length && !ctl.signal.aborted; i++) {
      const j = todo[i];
      status.textContent = `${i + 1} of ${todo.length}: ${j.view.label || j.view.name} …`;
      revealInEnvironment(j.card);
      j.card.open = true;
      try { if (await j.run(ctl.signal)) ok++; } catch (e) {
        failed++;
        if (e.status === 401 || e.status === 403) { status.textContent = e.message; break; }
      }
      bar.value = i + 1;
    }
    const stopped = ctl.signal.aborted;
    ctl = null;
    genBtn.disabled = false; stopBtn.hidden = true; bar.hidden = true;
    if (!/not accepted/.test(status.textContent)) status.textContent = `${stopped ? 'Stopped. ' : ''}${ok} of ${todo.length} AI views generated${failed ? `, ${failed} failed (see the views)` : ''}.`;
  });

  return h('div', { class: 'sv-doc ui' },
    h('div', { class: 'sv-doc-row' }, h('span', { class: 'font-semibold' }, 'Documentation'), openAll, closeAll,
      jobs.length ? [genBtn, againLabel, settingsLink, stopBtn] : null),
    jobs.length ? settings.form : null,
    h('div', { class: 'sv-doc-row' }, bar, status),
    contents);
}

// ---------- the stakeholder selection: only the views for the selected stakeholder ----------

/** Name of the selected stakeholder (e.g. 'ProductManager'); '' for all views. Kept while the visitor switches projects. */
let selectedStakeholder = '';

/**
 * The selection of a stakeholder above the sections: a small dropdown. Each section shows SYSMOD views (core.SECTION_VIEWS)
 * whose viewpoints frame concerns of stakeholders (v.viewStakeholders); with a stakeholder selected, only the sections for that
 * stakeholder are shown. A section without stakeholders (its view definition is not in the model) is shown only for all views.
 * sections: an element with the sections (for the lines under their headings); root: where they are when apply() runs.
 * Returns { el, apply }; apply() after the sections are in the page. null if the model has no stakeholders of views.
 */
function stakeholderFilter(v, sections, root) {
  const vs = v.viewStakeholders;
  if (!vs?.stakeholders.length) return null;
  if (!vs.stakeholders.some((st) => st.name === selectedStakeholder)) selectedStakeholder = '';
  const status = h('span', { class: 'sv-filter-status', 'aria-live': 'polite' });
  const select = h('select', { id: 'sv-filter-select', class: 'sv-filter-select', onchange: () => { selectedStakeholder = select.value; apply(); } },
    h('option', { value: '' }, 'all stakeholders'),
    vs.stakeholders.map((st) => h('option', { value: st.name, title: st.qualifiedName }, st.label)));
  select.value = selectedStakeholder;
  const el = h('p', { class: 'ui text-muted sv-filter' },
    h('label', { for: 'sv-filter-select' }, 'Views for'), ' ', select, ' ', status);

  // under the heading of each section without view cards (the SYSMOD Map Navigator): its views and their stakeholders;
  // the sections of the artifacts show their views as cards, each with its stakeholders
  const artifactSections = new Set(ARTIFACT_ORDER.map(targetOf));
  for (const [id, info] of Object.entries(vs.sections)) {
    if (artifactSections.has(id)) continue;
    const head = sections.querySelector('#' + id + '-h');
    if (!head) continue;
    const who = info.stakeholders.length ? info.stakeholders.map((st) => st.label).join(', ') : 'no stakeholders in the model';
    head.after(h('p', { class: 'ui text-muted sv-for' }, h('span', { class: 'notation' }, info.views.join(', ') || 'no view definition in the model'), ' · for ', who));
  }

  function apply() {
    // the views: only those for the stakeholder
    const cards = [...root.querySelectorAll('.sv-view')];
    for (const card of cards) card.hidden = !!selectedStakeholder && !card.dataset.stakeholders.includes(' ' + selectedStakeholder + ' ');
    for (const block of root.querySelectorAll('.sv-views')) block.classList.toggle('sv-views-none', ![...block.querySelectorAll('.sv-view')].some((c) => !c.hidden));
    // a section with view cards is shown if one of its views is; the others (the SYSMOD Map Navigator) by their view definitions
    for (const sec of root.querySelectorAll('section.sv-sec')) {
      const own = sec.querySelectorAll('.sv-view');
      if (own.length) { sec.hidden = ![...own].some((c) => !c.hidden); continue; }
      const info = vs.sections[sec.id];
      sec.hidden = !!info && !!selectedStakeholder && !info.stakeholders.some((st) => st.name === selectedStakeholder);
    }
    // cells of the SYSMOD Map whose section is hidden
    for (const a of root.querySelectorAll('a.sv-cell.on[href^="#"], a.sv-zz-stop[href^="#"]')) {
      const hidden = !!root.querySelector(a.getAttribute('href'))?.hidden;
      a.classList.toggle('sv-cell-hidden', hidden);
      if (hidden) a.setAttribute('aria-disabled', 'true'); else a.removeAttribute('aria-disabled');
    }
    const shown = cards.filter((c) => !c.hidden).length;
    status.textContent = selectedStakeholder ? `· ${shown} of ${cards.length} views` : `· ${cards.length} views`;
  }
  return { el, apply };
}

// ---------- the page ----------

/** The commit to preselect: the one in the address, else the head of the default branch, else the newest */
function preselectedCommit(commits, wanted, head) {
  const has = (id) => id && commits.some((c) => c['@id'] === id);
  if (has(wanted)) return wanted;
  if (has(head)) return head;
  return commits[0]?.['@id'] || '';
}

function commitLabel(c, head) {
  const d = Date.parse(c.created || '');
  const date = d ? new Date(d).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' }) : c['@id'].slice(0, 8);
  return date + when(c.description, ' · ' + String(c.description).slice(0, 60)) + when(c['@id'] === head, '  (head of the default branch)');
}

async function start(root, cfg) {
  // addresses relative to the page (import() would resolve them relative to this script)
  const abs = (u) => (u ? new URL(u, document.baseURI).href : u);
  cfg = { ...cfg, core: abs(cfg.core), api: abs(cfg.api), engine: cfg.engine && { ...cfg.engine, base: abs(cfg.engine.base) } };
  if (cfg.plemlEditor) plemlEditor = cfg.plemlEditor;
  configureHidden(cfg);
  const core = preloaded.core || await import(cfg.core);
  const apiMod = preloaded.api || await import(cfg.api);
  const $ = (sel) => root.querySelector(sel);

  // ---------- state in the address (never the token) ----------
  const params = new URLSearchParams(location.search);
  const setParams = (obj) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(obj)) {
      if (v) p.set(k, v);
    }
    const q = p.toString();
    history.replaceState(null, '', location.pathname + when(q, '?' + q) + location.hash);
  };

  // ---------- source tabs ----------
  const tabs = [...root.querySelectorAll('[data-src-tab]')];
  const panels = [...root.querySelectorAll('[data-src-panel]')];
  const showTab = (name) => {
    for (const t of tabs) t.setAttribute('aria-selected', String(t.dataset.srcTab === name));
    for (const p of panels) p.hidden = p.dataset.srcPanel !== name;
  };
  tabs.forEach((t) => t.addEventListener('click', () => showTab(t.dataset.srcTab)));
  root.querySelector('[data-js-only]')?.removeAttribute('hidden');

  // once a model is shown, the choice of the model shrinks to one line, so that the SYSMOD Map Navigator is at the top
  const chooser = $('.sv-source');
  const loadedText = h('span', {});
  const loadedBar = h('p', { class: 'ui sv-loaded-bar' }, loadedText, ' ',
    h('button', { type: 'button', class: 'sv-ai-link ui', onclick: () => chooser.classList.remove('sv-loaded') }, 'Open another model'));
  chooser?.prepend(loadedBar);

  // ---------- the model ----------
  let model = null, source = null;   // source: { kind: 'server'|'example'|'files', label, server?, project?, commit? }
  const out = $('[data-out]');
  const pick = $('[data-pick]'), pickSel = $('[data-pick-select]');

  function render(projectId, ms) {
    const v = readShownProject(core, model, projectId);
    aiModel = model; aiCore = core; aiJobs = []; aiProject = projectId;
    aiGenerate = !(source?.kind === 'example' && source.main);
    if (source?.kind === 'server') setParams({ server: source.server, project: source.project, commit: source.commit, sysmod: projectId });
    const sections = projectSections(v);
    const holder = h('div', {}, sections);
    const filter = stakeholderFilter(v, holder, out);
    const ex = cfg.example;
    renderingOf = source?.kind !== 'example' || !ex ? () => null
      : ex.renderings ? (f) => ex.renderings[f] || null
        : (f) => (ex.views ?? ex.dir + 'views/') + f;
    const mainProject = projectId === pickSel.options[0]?.value;
    hasExampleAI = (id) => !!source?.main && (mainProject || id === v.environment?.id);
    addArtifactViews(holder, v);
    const env = v.environment ? environmentSection(v.environment) : null;
    const head = projectHead(v, source?.label || '', model.size, ms);
    // first the SYSMOD Map Navigator, the main entry point; then the project, its environment and the artifacts
    const [map, ...artifacts] = [...holder.childNodes];
    const rest = h('div', {}, ...(filter ? [filter.el] : []), ...artifacts);
    out.replaceChildren(map, head, ...(env ? [env] : []), rest);
    // directly after the SYSMOD Map Navigator and its completeness check: the documentation bar with all views
    const doc = docBar(out, v);
    if (doc) map.after(doc);
    filter?.apply();
    out.querySelector('h2')?.setAttribute('tabindex', '-1');
    out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function useElements(elements, src) {
    const t0 = performance.now();
    model = core.createModel(elements);
    source = src;
    const projects = core.findProjects(model);
    out.replaceChildren();
    if (!projects.length) {
      pick.hidden = true;
      out.append(h('div', { class: 'mc-result mc-bad' },
        h('p', { class: 'mc-verdict' }, 'No SYSMOD project found'),
        h('p', { class: 'm-0' }, 'The model has ' + nf.format(model.size) + ' elements, but none of them is a SYSMOD project (#project, or a specialization of SYSMOD::Project). '
          + 'The SYSMOD library must be part of the same model.')));
      return;
    }
    const label = (p) => (p.qualifiedName && p.qualifiedName !== p.name ? p.name + '  (' + p.qualifiedName + ')' : p.name);
    pickSel.replaceChildren(...projects.map((p) => h('option', { value: p.id }, label(p))));
    pick.hidden = projects.length < 2;
    const first = projects.find((p) => p.id === params.get('sysmod')) || projects[0];
    pickSel.value = first.id;
    loadedText.textContent = 'Model: ' + src.label + ' ·';
    chooser?.classList.add('sv-loaded');
    render(first.id, performance.now() - t0);
  }
  pickSel.addEventListener('change', () => render(pickSel.value));

  // ---------- 1. SysML v2 API server ----------
  const f = {
    url: $('[data-url]'), token: $('[data-token]'), connect: $('[data-connect]'), st: $('[data-status-server]'),
    projRow: $('[data-proj-row]'), proj: $('[data-proj]'), projFilter: $('[data-proj-filter]'),
    commit: $('[data-commit]'), load: $('[data-load]'), err: $('[data-err-server]'),
  };
  let client = null, projectList = [], abort = null;
  if (params.get('server')) {
    f.url.value = params.get('server');
    showTab('server');
  }
  // the servers of the relay as suggestions for the address field
  $('[data-relay-list]')?.replaceChildren(...(cfg.relay?.servers || []).filter((u) => u !== '*').map((u) => h('option', { value: u })));

  const showError = (box, e) => {
    if (e?.name !== 'AbortError') box.replaceChildren(errorBox(e));
  };

  async function connect() {
    f.err.replaceChildren();
    f.projRow.hidden = true;
    try {
      client = apiMod.createClient({ baseUrl: f.url.value, token: f.token.value, relay: cfg.relay });
      f.url.value = client.base;
      const via = when(client.viaRelay, ' via ' + (cfg.relay?.label || 'the relay'));
      setStatus(f.st, 'Connecting' + via + ' …');
      projectList = await client.projects();
      if (!projectList.length) {
        setStatus(f.st, 'The server has no projects.', 'bad');
        return;
      }
      setStatus(f.st, nf.format(projectList.length) + ' projects' + via, 'ok');
      f.proj.replaceChildren();   // a new server: no selection carried over from the previous one
      fillProjects();
      f.projRow.hidden = false;
      const want = params.get('project');
      if (want && projectList.some((p) => p['@id'] === want)) f.proj.value = want;
      await loadCommits();
    } catch (e) {
      setStatus(f.st, '');
      showError(f.err, e);
    }
  }
  f.connect.addEventListener('click', () => void connect());
  f.url.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') f.connect.click();
  });

  function fillProjects() {
    const q = f.projFilter.value.trim().toLowerCase();
    const keep = f.proj.value;
    const list = projectList.filter((p) => !q || String(p.name || '').toLowerCase().includes(q) || p['@id'].includes(q));
    f.proj.replaceChildren(...list.map((p) => h('option', { value: p['@id'] }, p.name || p['@id'])));
    if (list.some((p) => p['@id'] === keep)) f.proj.value = keep;
  }
  f.projFilter.addEventListener('input', () => {
    const before = f.proj.value;
    fillProjects();
    if (f.proj.value !== before) void loadCommits();
  });
  f.proj.addEventListener('change', () => void loadCommits());

  async function defaultHead(pid) {
    try {
      const p = await client.project(pid);
      const bid = p?.defaultBranch?.['@id'];
      if (!bid) return null;
      const b = (await client.branches(pid)).find((x) => x['@id'] === bid);
      return b?.head?.['@id'] || null;
    } catch {
      return null;
    }
  }

  async function loadCommits() {
    f.commit.replaceChildren(h('option', {}, 'Loading commits …'));
    f.load.disabled = true;
    const pid = f.proj.value;
    if (!pid) return;
    try {
      const [commits, head] = await Promise.all([client.commits(pid), defaultHead(pid)]);
      if (pid !== f.proj.value) return;   // the visitor chose another project meanwhile
      if (!commits.length) {
        f.commit.replaceChildren(h('option', {}, 'This project has no commits.'));
        return;
      }
      f.commit.replaceChildren(...commits.map((c) => h('option', { value: c['@id'] }, commitLabel(c, head))));
      f.commit.value = preselectedCommit(commits, params.get('commit'), head);
      f.load.disabled = false;
    } catch (e) {
      f.commit.replaceChildren();
      showError(f.err, e);
    }
  }

  async function loadModel() {
    f.err.replaceChildren();
    abort?.abort();
    abort = new AbortController();
    const pid = f.proj.value, cid = f.commit.value;
    const pname = f.proj.selectedOptions[0]?.textContent || pid;
    f.load.disabled = true;
    try {
      setStatus(f.st, 'Loading the model …');
      const onProgress = (n) => setStatus(f.st, 'Loading the model … ' + nf.format(n) + ' elements');
      const elements = await client.elements(pid, cid, { signal: abort.signal, onProgress });
      setStatus(f.st, nf.format(elements.length) + ' elements loaded', 'ok');
      setParams({ server: client.base, project: pid, commit: cid });
      useElements(elements, { kind: 'server', label: pname + ' on ' + new URL(client.base).host, server: client.base, project: pid, commit: cid });
    } catch (e) {
      setStatus(f.st, '');
      showError(f.err, e);
    } finally {
      f.load.disabled = false;
    }
  }
  f.load.addEventListener('click', () => void loadModel());

  // ---------- 2. + 3. The example and files ----------
  let manifestPromise = null;
  // cfg.example.inline = { manifest, texts: { name: text } }: the files are in the page (single-file build), else they are fetched
  const inline = cfg.example?.inline;
  const exampleText = async (name) => {
    if (inline) { if (!(name in inline.texts)) throw new Error(name + ' is not in this page.'); return inline.texts[name]; }
    const r = await fetch(cfg.example.dir + name);
    if (!r.ok) throw new Error(name + ' could not be loaded (HTTP ' + r.status + ')');
    return r.text();
  };
  const manifest = () => {
    if (inline) return Promise.resolve(inline.manifest);
    manifestPromise ||= fetch(cfg.example.manifest).then((r) => {
      if (!r.ok) throw new Error('The SYSMOD files could not be loaded.');
      return r.json();
    });
    return manifestPromise;
  };
  const sysmodFiles = async (roles) => {
    const m = await manifest();
    const files = m.files.filter((x) => roles.includes(x.role));
    return Promise.all(files.map(async (x) => ({ name: x.name, text: await exampleText(x.name) })));
  };

  const ex = { btn: $('[data-example]'), st: $('[data-status-example]'), err: $('[data-err-example]') };
  /** story: name of a MicroStory snippet (microstories/<story>.sysml), opened with the SYSMOD library instead of the whole Delivery Drone example */
  async function openExample(story) {
    ex.err.replaceChildren();
    ex.btn.disabled = true;
    try {
      let sources;
      if (story) {
        const m = await manifest();
        if (!m.files.some((x) => x.role === 'microstory' && x.name === `microstories/${story}.sysml`)) throw new Error('This MicroStory model does not exist.');
        const small = await Promise.all([`microstories/${story}.sysml`].map(async (n) => ({ name: n, text: await exampleText(n) })));
        sources = [...(await sysmodFiles(['library'])), ...small];
      } else sources = await sysmodFiles(['library', 'example']);
      const elements = await elementsFromSources(cfg.engine, sources, ex.st);
      setStatus(ex.st, nf.format(elements.length) + ' elements', 'ok');
      setParams({ example: story ? `microstory-${story}` : 'drone' });
      useElements(elements, { kind: 'example', main: !story, label: story ? `SYSMOD MicroStory model: ${story}` : 'SYSMOD Delivery Drone example' });
    } catch (e) {
      setStatus(ex.st, '');
      showError(ex.err, e);
    } finally {
      ex.btn.disabled = false;
    }
  }
  ex.btn?.addEventListener('click', () => void openExample());

  /** .sysml files, read together with the packages of the SYSMOD library that they do not bring along (core.libraryFilesFor,
   *  the same rule as in the SysML v2 checker). Returns the elements and a note on the library, for the status line. */
  async function elementsFromSysmlFiles(files, statusEl) {
    if (!cfg.engine) throw withHint('.sysml files need the SysML v2 engine, which this page does not have.', 'Open a .json file with the elements of a commit, or use mbse4u.com/tools/sysmod-viewer/, which reads .sysml files.');
    const own = await Promise.all(files.map(async (x) => ({ name: x.name, text: await x.text() })));
    const lib = core.libraryFilesFor(own, await sysmodFiles(['library']));
    const version = (await manifest()).version;
    const note = (lib.added.length ? `Added from the SYSMOD library${version ? ' ' + version : ''}: ${lib.added.join(', ')}.` : 'No package of the SYSMOD library added.')
      + (lib.own.length ? ` Your own: ${lib.own.join(', ')}.` : '');
    const elements = await elementsFromSources(cfg.engine, [...lib.files, ...own], statusEl);
    return Object.assign(elements, { libraryNote: note });
  }

  const fl = { input: $('[data-files]'), st: $('[data-status-files]'), err: $('[data-err-files]') };
  async function openFiles() {
    fl.err.replaceChildren();
    const picked = [...fl.input.files];
    if (!picked.length) return;
    const ofKind = (...ext) => picked.filter((x) => ext.some((e) => x.name.toLowerCase().endsWith(e)));
    const jsons = ofKind('.json'), texts = ofKind('.sysml', '.kerml');
    try {
      if (!jsons.length && !texts.length) throw new Error('Choose .sysml files or a .json file.');
      setStatus(fl.st, 'Reading …');
      const elements = jsons.length ? await elementsFromJsonFiles(jsons) : await elementsFromSysmlFiles(texts, fl.st);
      setStatus(fl.st, nf.format(elements.length) + ' elements' + (elements.libraryNote ? '. ' + elements.libraryNote : ''), 'ok');
      setParams({});
      useElements(elements, { kind: 'files', label: picked.map((x) => x.name).join(', ') });
    } catch (e) {
      setStatus(fl.st, '');
      showError(fl.err, e);
    }
  }
  fl.input.addEventListener('change', () => void openFiles());

  // ---------- start ----------
  const exampleParam = params.get('example') || '';
  const storyParam = /^microstory-([a-z0-9-]+)$/.exec(exampleParam)?.[1];
  if ((exampleParam === 'drone' || storyParam) && ex.btn && cfg.engine) {
    showTab('example');
    await openExample(storyParam);
  }
}

const viewerRoot = document.getElementById('sysmod-viewer');
if (viewerRoot) {
  start(viewerRoot, JSON.parse(viewerRoot.dataset.config)).catch((e) => {
    viewerRoot.querySelector('[data-out]')?.replaceChildren(errorBox(e));
    console.error(e);
  });
}
