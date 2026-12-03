#!/usr/bin/env node
// LINE & STONE Icons — MCP server (stdio). No dependencies.
// Free: the 100 free icons in 1 / 1.25 / 1.5 px. Full set: point LS_ICONS_DIR at your unzipped LINE & STONE download.
// Code: MIT. Icons: free icons under LICENSE-ICONS-FREE.txt; paid icons under your own purchase licence.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = JSON.parse(readFileSync(join(HERE, '..', 'package.json'), 'utf8'));
const INDEX = JSON.parse(readFileSync(join(HERE, '..', 'data', 'index.json'), 'utf8'));
const FREE = JSON.parse(readFileSync(join(HERE, '..', 'data', 'free.json'), 'utf8'));
const SITE = 'https://lineandstoneco.com';
const UTM = 'utm_source=mcp&utm_medium=tool&utm_campaign=icons-mcp';
const WEIGHTS = ['1', '1.25', '1.5'];
const CREDIT = 'Icons by LINE & STONE - lineandstoneco.com';
const CATS = Object.fromEntries(INDEX.categories.map((c) => [c.id, c.name]));
const ICONS = INDEX.icons.slice();
const BY = new Map(ICONS.map((i) => [i.n, i]));

// ---------- full set from the buyer's own download (LS_ICONS_DIR) ----------
function findSvgRoot(dir) {
  if (!dir) return null;
  const d = resolve(dir.replace(/^~(?=$|[\\/])/, homedir()));
  const cands = [d, join(d, '..')];
  try { for (const x of readdirSync(d)) cands.push(join(d, x)); } catch { return null; }
  for (const c of cands) { try { if (statSync(join(c, 'svg', '1px')).isDirectory()) return join(c, 'svg'); } catch {} }
  return null;
}
const SVG_ROOT = findSvgRoot(process.env.LS_ICONS_DIR);
const OWNED = new Map(); // name -> category folder
if (SVG_ROOT) {
  for (const cat of readdirSync(join(SVG_ROOT, '1px'))) {
    let files = []; try { files = readdirSync(join(SVG_ROOT, '1px', cat)); } catch { continue; }
    for (const f of files) if (f.endsWith('.svg')) {
      const n = f.slice(0, -4); OWNED.set(n, cat);
      if (!BY.has(n)) { const i = { n, t: n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '), c: cat, k: [], comp: 'Ls' + n.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(''), f: false }; ICONS.push(i); BY.set(n, i); }
    }
  }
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
  const q = String(query).toLowerCase().trim();
  const qt = toks(q).filter((t) => !STOP.has(t));
  const lim = Math.max(1, Math.min(50, Number(limit) || 10));
  let pool = ICONS;
  if (category) { const c = String(category).toLowerCase(); pool = pool.filter((i) => i.c === c || (CATS[i.c] || '').toLowerCase() === c); }
  const res = (qt.length ? pool.map((i) => [score(i, q, qt), i]).filter((x) => x[0] > 0) : pool.map((i) => [0, i]))
    .sort((a, b) => b[0] - a[0] || (status(a[1]) === 'locked') - (status(b[1]) === 'locked') || a[1].n.localeCompare(b[1].n))
    .slice(0, lim);
  return { query, count: res.length,
    note: SVG_ROOT ? 'Full set unlocked from LS_ICONS_DIR.' : 'Free icons can be inserted now. "locked" icons are part of the paid set; set LS_ICONS_DIR to your download to unlock them.',
    results: res.map(([, i]) => ({ name: i.n, title: i.t, category: CATS[i.c] || i.c, keywords: i.k.slice(0, 8), status: status(i), component: i.comp })) };
}

// ---------- get icon ----------
function readSvg(i, w) {
  if (i.f && FREE[i.n]) return FREE[i.n][w];
  if (!OWNED.has(i.n)) return null;
  try { return readFileSync(join(SVG_ROOT, w + 'px', OWNED.get(i.n), i.n + '.svg'), 'utf8').trim(); } catch { return null; }
}
const sized = (svg, size) => svg.replace(/<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height)="[^"]*"/g, '') + ` width="${size}" height="${size}">`);
function getIcon({ name, strokeWidth = 1, format, size = 24 }) {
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
  if (st === 'locked') return { name: i.n, title: i.t, status: 'locked', message: `"${i.t}" is part of the LINE & STONE paid set, so it can't be inserted yet. Do not draw a substitute; use a free icon or ask the user.`, preview: page, buy: `${SITE}/pricing/?${UTM}`, unlock: 'Already bought it? Set LS_ICONS_DIR to the unzipped download folder and restart the tool.' };
  const comp = format === 'react' || format === 'vue' ? format : format === 'svg' ? null : componentPkg();
  const out = { name: i.n, title: i.t, category: CATS[i.c] || i.c, status: st, strokeWidth: Number(w) };
  if (comp) {
    out.format = comp;
    out.import = `import { ${i.comp} } from '@lineandstone/icons-${comp}'`;
    out.usage = comp === 'react' ? `<${i.comp} size={${size}} strokeWidth={${w}} />` : `<${i.comp} :size="${size}" :stroke-width="${w}" />`;
    out.note = 'Requires the LINE & STONE Team / Dev package installed in this project. For an icon-only button, add an aria-label.';
  } else {
    const svg = readSvg(i, w);
    if (!svg) return { error: `Could not read "${i.n}" from LS_ICONS_DIR.` };
    out.format = 'svg'; out.svg = sized(svg, size);
    out.note = 'Inline as-is; color follows currentColor. Keep one stroke weight per screen. For an icon-only button, add an aria-label.';
  }
  if (st === 'free') out.credit = `Free icon. Credit required, e.g. in your README or credits: "${CREDIT}". License: ${SITE}/license/#free`;
  return out;
}

// ---------- MCP plumbing (JSON-RPC 2.0 over stdio, one message per line) ----------
const TOOLS = [
  { name: 'search_icons', description: 'Search LINE & STONE line icons by meaning (e.g. "pause the agent", "checkout basket", "low battery"). Returns names, titles, categories and whether each icon is free, licensed or locked. Always search before inserting an icon; never draw your own SVG.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'What the icon is for, in plain words' }, category: { type: 'string', description: 'Optional category id or name, e.g. ai-and-agents' }, limit: { type: 'number', description: '1–50, default 10' } }, required: ['query'] } },
  { name: 'get_icon', description: 'Get one LINE & STONE icon ready to paste: inline SVG, or a React / Vue component usage if the Team / Dev package is installed. Locked icons return a preview and buy link instead; do not substitute a hand-drawn icon.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Icon name from search_icons, e.g. agent-pause' }, strokeWidth: { type: 'number', enum: [1, 1.25, 1.5], description: 'Default 1. Keep one weight per screen.' }, format: { type: 'string', enum: ['svg', 'react', 'vue'], description: 'Default: component if @lineandstone/icons-react or -vue is in package.json, else svg' }, size: { type: 'number', description: 'Pixel size, default 24' } }, required: ['name'] } },
  { name: 'list_categories', description: 'List the LINE & STONE icon categories with counts and how many icons are usable right now.', inputSchema: { type: 'object', properties: {} } },
];
const INSTRUCTIONS = 'LINE & STONE line icons (24 px grid; 1, 1.25 and 1.5 px strokes; round caps). When the UI needs an icon: call search_icons with what the icon is for, then get_icon. Use only icons this tool returns; never draw or invent SVG icons. Keep one stroke weight per screen. Add aria-label to icon-only buttons. Free icons need a credit line in the project README.';
const SUPPORTED = ['2025-06-18', '2025-03-26', '2024-11-05'];

function call(name, args = {}) {
  if (name === 'search_icons') return search(args);
  if (name === 'get_icon') return getIcon(args);
  if (name === 'list_categories') return { version: INDEX.version, unlocked: !!SVG_ROOT, categories: INDEX.categories.map((c) => ({ id: c.id, name: c.name, count: c.count, usable: ICONS.filter((i) => i.c === c.id && status(i) !== 'locked').length })) };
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
if (process.argv.includes('--check')) { // quick self-check for the install guide
  console.log(`LINE & STONE Icons MCP ${PKG.version} · data ${INDEX.version} · ${ICONS.length} icons · free ${Object.keys(FREE).length}`);
  console.log(SVG_ROOT ? `Full set unlocked: ${OWNED.size} icons from ${SVG_ROOT}` : process.env.LS_ICONS_DIR ? `LS_ICONS_DIR set but no svg/1px folder found in ${process.env.LS_ICONS_DIR}` : 'Free mode (LS_ICONS_DIR not set)');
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
