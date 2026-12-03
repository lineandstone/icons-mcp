"""Build data/index.json and data/free.json from the website build (same data as the v1.1.0 release).
Run from anywhere: python3 scripts/build-data.py /home/claude/site"""
import json, re, sys, os
SITE = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/site'
OUT = os.path.join(os.path.dirname(__file__), '..', 'data')
src = open(os.path.join(SITE, 'build.py')).read()
ns = {}
exec(re.search(r'^CAT_ORDER = .*?\]\n', src, re.S | re.M).group(0), ns)
exec(re.search(r'^CAT_EN = \{.*?\}\n', src, re.S | re.M).group(0), ns)
exec('import re\n' + re.search(r'^def weight\(svg, w\):.*?return re.sub\(.*?\n', src, re.S | re.M).group(0), ns)
CFG = json.load(open(os.path.join(SITE, 'site.config.json')))
ICONS = json.load(open(os.path.join(SITE, 'build/icons.json')))
DN = json.load(open(os.path.join(SITE, 'build/icon-display-names.json')))
ACR = set(DN['acronyms'])
def title(n):
    if n in DN['overrides']: return DN['overrides'][n]
    s = n
    for comp in DN['keepHyphen']:
        if comp in s: s = s.replace(comp, comp.replace('-', '~'))
    cap = lambda w: w.upper() if w in ACR else w[:1].upper() + w[1:]
    return ' '.join('-'.join(cap(p) for p in w.split('~')) for w in s.split('-'))
FREE = set(CFG['freeSample']['pick'])
index = {'version': CFG['updates']['releases'][-1]['version'] if CFG['updates'].get('releases') else '1.1.0',
         'categories': [{'id': c, 'name': ns['CAT_EN'][c], 'count': sum(1 for d in ICONS if d['cat'] == c)} for c in ns['CAT_ORDER']],
         'icons': [{'n': d['n'], 't': title(d['n']), 'c': d['cat'], 'k': d.get('k') or [], 'comp': d['c'], 'f': d['n'] in FREE} for d in ICONS]}
free = {d['n']: {str(w): ns['weight'](d['v']['outline'], w) for w in (1, 1.25, 1.5)} for d in ICONS if d['n'] in FREE}
assert len(free) == len(FREE) == 100, len(free)
json.dump(index, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(free, open(os.path.join(OUT, 'free.json'), 'w'), separators=(',', ':'), ensure_ascii=False)
print('icons', len(index['icons']), 'free', len(free), 'version', index['version'])
