// Spawns the server over stdio and checks the MCP handshake and the three tools.
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
const env = { ...process.env }; if (process.argv[2]) env.LS_ICONS_DIR = process.argv[2]; else delete env.LS_ICONS_DIR;
const p = spawn(process.execPath, [new URL('../bin/server.js', import.meta.url).pathname], { env });
let buf = '', id = 0; const wait = new Map();
p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); wait.get(m.id)?.(m); } });
const rpc = (method, params) => new Promise((r) => { const n = ++id; wait.set(n, r); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: n, method, params }) + '\n'); });
const tool = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result.structuredContent;
const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } });
assert.equal(init.result.serverInfo.name, 'lineandstone-icons');
p.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
const tl = await rpc('tools/list', {}); assert.deepEqual(tl.result.tools.map((t) => t.name), ['search_icons', 'get_icon', 'map_icons', 'list_categories']);
const queries = ['pause the agent', 'checkout basket', 'shopping cart', 'low battery', 'electric guitar', 'settings', 'home', 'robot arm welding', 'tea', 'launch to production'];
for (const q of queries) { const r = await tool('search_icons', { query: q, limit: 3 }); console.log(q.padEnd(22), '→', r.results.map((x) => `${x.name}(${x.status})`).join(', ')); }
const free = await tool('get_icon', { name: 'home', strokeWidth: 1.5 }); assert.equal(free.status, 'free'); assert.match(free.svg, /stroke-width="1.5"/); assert.ok(free.credit);
const paid = await tool('get_icon', { name: 'agent-pause' }); console.log('agent-pause →', paid.status, paid.svg ? 'svg ' + paid.svg.length : paid.buy);
const react = await tool('get_icon', { name: 'home', format: 'react', size: 20 }); assert.equal(react.usage, '<LsHome size={20} strokeWidth={1} />');
const bad = await tool('get_icon', { name: 'gitar electric' }); assert.ok(bad.error); console.log('typo →', bad.suggestions.join(', '));
const mp = await tool('map_icons', { names: ['MagnifyingGlassIcon', 'X', 'Loader2', 'IconSearch', 'HiOutlineXMark', 'Squares2X2Icon', 'Twitter'] });
assert.deepEqual(mp.results.map((r) => r.to), ['search', 'close', 'loader', 'search', 'close', 'grid', null]); console.log('map_icons', JSON.stringify(mp.summary));
const cats = await tool('list_categories', {}); assert.equal(cats.categories.length, 17); console.log('usable', cats.categories.reduce((a, c) => a + c.usable, 0));
const unk = await rpc('foo/bar', {}); assert.equal(unk.error.code, -32601);
console.log('OK'); p.kill();
