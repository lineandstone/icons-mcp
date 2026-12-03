#!/usr/bin/env node
// LINE & STONE Icons — MCP server (stdio). No dependencies.
// Free: the 100 free icons in 1 / 1.25 / 1.5 px. Full set: point LS_ICONS_DIR at your unzipped LINE & STONE download.
// Code: MIT. Icons: free icons under LICENSE-ICONS-FREE.txt (Essentials CC BY 4.0, others LINE & STONE Free License); paid icons under your own purchase licence.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { locate } from './locate.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(join(HERE, '..', 'package.json'), 'utf8'));
const INDEX = JSON.parse(readFileSync(join(HERE, '..', 'data', 'index.json'), 'utf8'));
const FREE = JSON.parse(readFileSync(join(HERE, '..', 'data', 'free.json'), 'utf8'));
const ALIASES = JSON.parse(readFileSync(join(HERE, '..', 'data', 'aliases.json'), 'utf8')).libraries;
const SITE = 'https://lineandstoneco.com';
const UTM = 'utm_source=mcp&utm_medium=tool&utm_campaign=icons-mcp';
const WEIGHTS = ['1', '1.25', '1.5'];
const CREDIT = 'Icons by LINE & STONE - lineandstoneco.com';
const CATS = Object.fromEntries(INDEX.categories.map((c) => [c.id, c.name]));
const ICONS = INDEX.icons.slice();
const BY = new Map(ICONS.map((i) => [i.n, i]));

// ---------- full set from the buyer's own download ----------
// Looked up on the first tool call (not at start-up), then cached. LS_ICONS_DIR is optional:
// without it we look for the download (folder or .zip) in Downloads / Desktop.
let LOC = null;
const OWNED = new Map(); // name -> category folder
function load() {
  if (LOC) return LOC;
  LOC = locate(process.env.LS_ICONS_DIR);
  if (LOC.source) for (const [n, cat] of LOC.source.owned) {
    OWNED.set(n, cat);
    if (!BY.has(n)) { const cap = (w) => w[0].toUpperCase() + w.slice(1); const i = { n, t: n.split('-').map(cap).join(' '), c: cat, k: [], comp: 'Ls' + n.split('-').map(cap).join(''), f: false }; ICONS.push(i); BY.set(n, i); }
  }
  return LOC;
}
const HOW = 'Put your LINE & STONE download (the .zip or the unzipped folder) in Downloads, then ask again. Or run `npx -y @lineandstone/icons-mcp setup` once.';
function unlockInfo() {
  const L = load();
  if (L.source) return { unlocked: true, icons: OWNED.size, from: L.source.path, kind: L.source.kind, ...(L.envBad ? { warning: `LS_ICONS_DIR (${process.env.LS_ICONS_DIR}) has no icons; using the download found in ${L.source.path} instead.` } : {}) };
  return { unlocked: false, lookedIn: L.dirs, ...(L.envBad ? { problem: `LS_ICONS_DIR is set to ${process.env.LS_ICONS_DIR}, but there is no svg/1px folder or LINE & STONE .zip there.` } : {}), howToUnlock: HOW };
}
const status = (i) => (i.f ? 'free' : OWNED.has(i.n) ? 'licensed' : 'locked');

// Team / Dev component packages installed in the current project?
function componentPkg() {
  try {
    const p = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));
    const deps = { ...p.dependencies, ...p.devDependencies };
    if (deps['@lineandstone/icons-react']) return 'react';
    if (deps['@lineandstone/icons-vue']) return 'vue';
  } catch {}
  return null;
}

// ---------- other icon libraries -> LINE & STONE (data/aliases.json) ----------
const LIBS = ['lucide', 'heroicons', 'tabler', 'phosphor', 'feather', 'material'];
const LIBNAME = { lucide: 'lucide', 'lucide-react': 'lucide', heroicons: 'heroicons', '@heroicons/react': 'heroicons', hero: 'heroicons', tabler: 'tabler', '@tabler/icons-react': 'tabler',
  phosphor: 'phosphor', '@phosphor-icons/react': 'phosphor', feather: 'feather', 'react-feather': 'feather', material: 'material', 'material-symbols': 'material', 'material-icons': 'material', '@mui/icons-material': 'material' };
const PREFIX = { Lu: 'lucide', Hi2: 'heroicons', Hi: 'heroicons', Tb: 'tabler', Pi: 'phosphor', Fi: 'feather', Md: 'material' }; // react-icons
// "MagnifyingGlassIcon", "HiOutlineXMark", "IconSearch", "LuLoader2", "search_outlined", "arrow-left" -> { lib, name: "kebab-case" }
function normalize(raw) {
  let s = String(raw || '').trim().split(/[\s.]/).pop(); let lib = null;
  const m = s.match(/^(Lu|Hi2|Hi|Tb|Pi|Fi|Md)(?=[A-Z])/);
  if (m) { lib = PREFIX[m[1]]; s = s.slice(m[1].length).replace(/^(Outline|Solid|Mini|Micro)(?=[A-Z])/, ''); if (lib === 'material') s = s.replace(/^(Outlined|Outline|Round|Sharp|TwoTone)(?=[A-Z])/, ''); }
  if (/^Icon[A-Z0-9]/.test(s)) { s = s.slice(4); lib = lib || 'tabler'; }
  if (/^.+Icon$/.test(s) && /[A-Za-z0-9]Icon$/.test(s)) { s = s.slice(0, -4); lib = lib || 'heroicons'; }
  s = s.replace(/(Outlined|TwoTone|Rounded|Sharp)$/, '').replace(/([a-z])([A-Z0-9])/g, '$1-$2').replace(/([0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2');
  return { lib, name: s.toLowerCase().replace(/[_\s]+/g, '-').replace(/-+/g, '-').replace(/(\d)-?x-?(\d)/g, '$1x$2').replace(/^-|-$/g, '') };
}
function alias(raw, library) {
  const { lib, name } = normalize(raw);
  const pref = LIBNAME[String(library || '').toLowerCase()] || lib;
  const order = pref ? [pref, ...LIBS.filter((l) => l !== pref)] : LIBS;
  const base = name.replace(/-(filled|fill|solid|bold|duotone|outline|outlined|regular|light|thin)$/, ''); // LINE & STONE is line-only: a filled original maps to its line version
  for (const [n, q] of [[name, null], ...(base !== name ? [[base, 'close']] : [])]) {
    for (const l of order) { const v = ALIASES[l] && ALIASES[l][n]; if (v) return { name, lib: l, to: v.replace(/~$/, ''), match: q || (v.endsWith('~') ? 'close' : 'exact') }; }
    if (BY.has(n)) return { name, lib: null, to: n, match: q || 'exact' };
  }
  return { name, lib: pref || null, to: null, match: 'none' };
}
function mapIcons({ names = [], library } = {}) {
  load();
  const list = (Array.isArray(names) ? names : String(names).split(/[,\n]/)).map((x) => String(x).trim()).filter(Boolean).slice(0, 300);
  const out = list.map((from) => {
    const a = alias(from, library);
    if (!a.to) return { from, to: null, match: 'none', suggestions: search({ query: a.name.replace(/-/g, ' '), limit: 3 }).results.map((r) => r.name),
      note: 'No LINE & STONE equivalent in the name table. Pick a suggestion only if it means the same thing; otherwise keep the original icon and tell the user.' };
    const i = BY.get(a.to);
    return { from, to: a.to, match: a.match, title: i.t, status: status(i), component: i.comp, ...(a.match === 'close' ? { note: 'Nearest LINE & STONE symbol; looks a little different from the original.' } : {}) };
  });
  const n = (k) => out.filter((x) => x.match === k).length;
  return { library: LIBNAME[String(library || '').toLowerCase()] || library || 'auto', summary: { total: out.length, exact: n('exact'), close: n('close'), none: n('none'), locked: out.filter((x) => x.status === 'locked').length },
    next: 'Replace each icon with get_icon(to). Keep the original where match is "none" and list those for the user. If any are "locked", tell the user they are in the paid set before inserting.',
    results: out };
}

// ---------- search ----------
const STOP = new Set(['a', 'an', 'the', 'for', 'of', 'to', 'in', 'on', 'and', 'or', 'with', 'icon', 'icons', 'button', 'my', 'our', 'that', 'this', 'add', 'use', 'show']);
const stem = (w) => w.replace(/(ing|ers|er|es|ed|s)$/, '') || w;
const toks = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/[\s-]+/).filter(Boolean);
function score(i, q, qt) {
  if (i.n === q.replace(/\s+/g, '-')) return 1000;
  const name = toks(i.n), title = toks(i.t), kws = i.k.map((k) => k.toLowerCase());
  const kwt = kws.flatMap(toks), all = new Set([...name, ...title, ...kwt].map(stem));
  let s = 0;
  if (kws.includes(q)) s += 60;
  if (i.t.toLowerCase() === q) s += 80;
  for (const t of qt) {
    const st = stem(t);
    if (name.includes(t)) s += 12; else if (name.map(stem).includes(st)) s += 10;
    if (title.map(stem).includes(st)) s += 6;
    if (all.has(st)) s += 6; else if ([...all].some((w) => w.length > 3 && (w.startsWith(st) || st.startsWith(w)))) s += 2;
    if (toks(CATS[i.c] || i.c).includes(t)) s += 1;
  }
  const hit = qt.filter((t) => all.has(stem(t))).length;
  if (qt.length > 1 && hit === qt.length) s += 15;
  return s;
}
function search({ query = '', category, limit = 10 }) {
  load();
  const q = String(query).toLowerCase().trim();
  const qt = toks(q).filter((t) => !STOP.has(t));
  const lim = Math.max(1, Math.min(50, Number(limit) || 10));
  let pool = ICONS;
  if (category) { const c = String(category).toLowerCase(); pool = pool.filter((i) => i.c === c || (CATS[i.c] || '').toLowerCase() === c); }
  const al = q ? alias(String(query).trim().replace(/\s+/g, '-')) : null; // also a name from another icon library? (MagnifyingGlassIcon, arrow path, X)
  const res = (qt.length ? pool.map((i) => [score(i, q, qt) + (al && al.to === i.n ? 500 : 0), i]).filter((x) => x[0] > 0) : pool.map((i) => [0, i]))
    .sort((a, b) => b[0] - a[0] || (status(a[1]) === 'locked') - (status(b[1]) === 'locked') || a[1].n.localeCompare(b[1].n))
    .slice(0, lim);
  return { query, count: res.length,
    note: LOC.source ? `Full set unlocked from ${LOC.source.path}.` : 'Free icons can be inserted now. "locked" icons are part of the paid LINE & STONE set; prefer a free icon, or tell the user how to unlock (see get_icon).',
    results: res.map(([, i]) => ({ name: i.n, title: i.t, category: CATS[i.c] || i.c, keywords: i.k.slice(0, 8), status: status(i), component: i.comp })) };
}

// ---------- get icon ----------
function readSvg(i, w) {
  if (i.f && FREE[i.n]) return FREE[i.n][w];
  if (!OWNED.has(i.n)) return null;
  try { return (LOC.source.read(i.n, w) || '').trim() || null; } catch { return null; }
}
const sized = (svg, size) => svg.replace(/<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height)="[^"]*"/g, '') + ` width="${size}" height="${size}">`);
function getIcon({ name, strokeWidth = 1, format, size = 24 }) {
  load();
  const n = String(name || '').trim().toLowerCase().replace(/\s+/g, '-');
  const i = BY.get(n);
  if (!i) {
    const alt = search({ query: name, limit: 5 }).results.map((r) => r.name);
    return { error: `No icon named "${name}".`, suggestions: alt, hint: 'Use search_icons to find the right name.' };
  }
  const w = String(strokeWidth === 'auto' ? 1 : strokeWidth);
  if (!WEIGHTS.includes(w)) return { error: 'strokeWidth must be 1, 1.25 or 1.5.' };
  const st = status(i);
  const page = `${SITE}/icons/${i.c}/${i.n}/?${UTM}`;
  if (st === 'locked') return { name: i.n, title: i.t, status: 'locked', message: `"${i.t}" is part of the LINE & STONE paid set, so it can't be inserted yet. Do not draw a substitute; use a free icon or ask the user.`, preview: page, buy: `${SITE}/pricing/?${UTM}`, unlock: unlockInfo() };
  const comp = format === 'react' || format === 'vue' ? format : format === 'svg' ? null : componentPkg();
  const out = { name: i.n, title: i.t, category: CATS[i.c] || i.c, status: st, strokeWidth: Number(w) };
  if (comp) {
    out.format = comp;
    out.import = `import { ${i.comp} } from '@lineandstone/icons-${comp}'`;
    out.usage = comp === 'react' ? `<${i.comp} size={${size}} strokeWidth={${w}} />` : `<${i.comp} :size="${size}" :stroke-width="${w}" />`;
    out.note = 'Requires the LINE & STONE Team / Dev package installed in this project. For an icon-only button, add an aria-label.';
  } else {
    const svg = readSvg(i, w);
    if (!svg) return { error: `Could not read "${i.n}" from ${LOC.source ? LOC.source.path : 'the download'}. The file may have been moved; ask again after putting the download back in Downloads.` };
    out.format = 'svg'; out.svg = sized(svg, size);
    out.note = 'Inline as-is; color follows currentColor. Keep one stroke weight per screen. For an icon-only button, add an aria-label.';
  }
  if (st === 'free') { const cc = i.c === 'essentials'; out.license = cc ? 'CC-BY-4.0' : 'LINE & STONE Free License 1.0'; out.credit = `Free icon (${cc ? 'CC BY 4.0, https://creativecommons.org/licenses/by/4.0/' : 'LINE & STONE Free License 1.0: no redistribution as icons, no logos, no AI training; ' + SITE + '/license/#free-license'}). Credit it in your README or credits: "${CREDIT}".`; }
  return out;
}

// ---------- MCP plumbing (JSON-RPC 2.0 over stdio, one message per line) ----------
const TOOLS = [
  { name: 'search_icons', description: 'Search LINE & STONE line icons by meaning (e.g. "pause the agent", "checkout basket", "low battery"). Returns names, titles, categories and whether each icon is free, licensed or locked. Always search before inserting an icon; never draw your own SVG.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'What the icon is for, in plain words' }, category: { type: 'string', description: 'Optional category id or name, e.g. ai-and-agents' }, limit: { type: 'number', description: '1–50, default 10' } }, required: ['query'] } },
  { name: 'get_icon', description: 'Get one LINE & STONE icon ready to paste: inline SVG, or a React / Vue component usage if the Team / Dev package is installed. Locked icons return a preview and buy link instead; do not substitute a hand-drawn icon.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Icon name from search_icons, e.g. agent-pause' }, strokeWidth: { type: 'number', enum: [1, 1.25, 1.5], description: 'Default 1. Keep one weight per screen.' }, format: { type: 'string', enum: ['svg', 'react', 'vue'], description: 'Default: component if @lineandstone/icons-react or -vue is in package.json, else svg' }, size: { type: 'number', description: 'Pixel size, default 24' } }, required: ['name'] } },
  { name: 'map_icons', description: 'Map icon names from another library (Lucide, Heroicons, Tabler, Phosphor, Feather, Material, react-icons) to LINE & STONE in one call. Use it first when the user asks to replace or migrate the icons in a project: pass every imported icon name exactly as written (e.g. "MagnifyingGlassIcon", "Loader2", "IconSearch", "HiOutlineXMark"). Returns the LINE & STONE name, exact / close / none, and status for each.',
    inputSchema: { type: 'object', properties: { names: { type: 'array', items: { type: 'string' }, description: 'Icon names as written in the code' }, library: { type: 'string', description: 'Optional: lucide, heroicons, tabler, phosphor, feather or material' } }, required: ['names'] } },
  { name: 'list_categories', description: 'List the LINE & STONE icon categories with counts, how many icons are usable right now, and whether (and from where) the full set is unlocked. Use it when the user asks why paid icons are locked.', inputSchema: { type: 'object', properties: {} } },
];
const INSTRUCTIONS = 'LINE & STONE line icons (24 px grid; 1, 1.25 and 1.5 px strokes; round caps). When the UI needs an icon: call search_icons with what the icon is for, then get_icon. To replace another icon library in a project (Lucide, Heroicons, Tabler, Phosphor, Feather, Material), first call map_icons with every imported icon name, then get_icon for each mapped name; keep the original where there is no match and tell the user. Use only icons this tool returns; never draw or invent SVG icons. Keep one stroke weight per screen. Add aria-label to icon-only buttons. Free icons need the credit line "Icons by LINE & STONE - lineandstoneco.com" in the project README or credits.';
const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];

function call(name, args = {}) {
  if (name === 'search_icons') return search(args);
  if (name === 'get_icon') return getIcon(args);
  if (name === 'map_icons') return mapIcons(args);
  if (name === 'list_categories') return { version: INDEX.version, unlock: unlockInfo(), categories: INDEX.categories.map((c) => ({ id: c.id, name: c.name, count: c.count, usable: ICONS.filter((i) => i.c === c.id && status(i) !== 'locked').length })) };
  throw Object.assign(new Error('Unknown tool: ' + name), { code: -32602 });
}
function handle(msg) {
  const { id, method, params = {} } = msg;
  if (id === undefined || id === null) return null; // notification
  try {
    if (method === 'initialize') {
      const v = SUPPORTED.includes(params.protocolVersion) ? params.protocolVersion : SUPPORTED[0];
      return { jsonrpc: '2.0', id, result: { protocolVersion: v, capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'lineandstone-icons', title: 'LINE & STONE Icons', version: PKG.version }, instructions: INSTRUCTIONS } };
    }
    if (method === 'ping') return { jsonrpc: '2.0', id, result: {} };
    if (method === 'tools/list') return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
    if (method === 'tools/call') {
      const r = call(params.name, params.arguments || {});
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(r, null, 2) }], structuredContent: r, isError: !!r.error } };
    }
    return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } };
  } catch (e) { return { jsonrpc: '2.0', id, error: { code: e.code || -32603, message: e.message } }; }
}

if (process.argv.includes('--version')) { console.log(PKG.version); process.exit(0); }
if (process.argv[2] === 'setup') { const { setup } = await import('./setup.js'); await setup(process.argv[3]); process.exit(0); }
if (process.argv.includes('--check')) { // quick self-check for the install guide
  const u = unlockInfo();
  console.log(`LINE & STONE Icons MCP ${PKG.version} · data ${INDEX.version} · ${INDEX.icons.length} icons · free ${Object.keys(FREE).length}`);
  console.log(u.unlocked ? `Full set unlocked: ${u.icons} icons from ${u.from}` : `Free mode. Looked in: ${u.lookedIn.join(', ')}`);
  if (u.warning || u.problem) console.log(u.warning || u.problem);
  if (!u.unlocked) console.log('Bought the full set? ' + u.howToUnlock);
  process.exit(0);
}
let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk; let nl;
  while ((nl = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, nl).trim(); buf = buf.slice(nl + 1);
    if (!line) continue;
    let msg; try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'); continue; }
    const out = Array.isArray(msg) ? msg.map(handle).filter(Boolean) : handle(msg);
    if (out && (!Array.isArray(out) || out.length)) process.stdout.write(JSON.stringify(out) + '\n');
  }
});
process.stdin.on('end', () => process.exit(0));
