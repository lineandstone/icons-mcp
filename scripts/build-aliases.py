#!/usr/bin/env python3
"""Build data/aliases.json: names in other open-source icon libraries -> LINE & STONE names.

Usage: python3 scripts/build-aliases.py <names.json>
names.json = {"lucide": {"name": ["alias", ...]}, "heroicons": {...}, ...} (icon names of each library, collected from their repos).
Mapping = curated table (scripts/aliases_curated.py) first, then exact names, reordered names (circle-x -> x-circle)
and variant suffixes (trash-2 -> trash, quality "close"). Values: "name" = same symbol, "name~" = nearest symbol."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from aliases_curated import CURATED, PER_LIBRARY
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LS = {i['n'] for i in json.load(open(os.path.join(ROOT, 'data/index.json')))['icons']}
for k, v in list(CURATED.items()) + [x for d in PER_LIBRARY.values() for x in d.items()]:
    assert v is None or v[0] in LS, (k, v)
VAR = {'round', 'alt', 'fill', 'filled', 'outline', 'outlined', 'solid', 'line', 'simple', 'medium', 'big', 'small', 'mini', 'micro',
       'duotone', 'thin', 'bold', 'light', 'regular', 'rounded', 'sharp', '1', '2', '3', '4', '5'}
SAME = {'1', '2', '3', '4', '5', 'outline', 'outlined', 'regular', 'simple', 'alt'}  # dropping these keeps the same symbol
BYSORT = {}
for n in sorted(LS):
    BYSORT.setdefault(tuple(sorted(n.split('-'))), n)

def match(n):
    if n in CURATED:
        return CURATED[n]
    if n in LS:
        return (n, 'exact')
    t = n.split('-')
    if tuple(sorted(t)) in BYSORT:
        return (BYSORT[tuple(sorted(t))], 'exact')
    t2 = [x for x in t if x not in VAR]
    if t2 and t2 != t:
        n2 = '-'.join(t2)
        if n2 in CURATED:
            v = CURATED[n2]
            return None if v is None else (v[0], 'close' if v[1] == 'close' else 'exact')
        q = 'exact' if set(t) - set(t2) <= SAME else 'close'
        if n2 in LS:
            return (n2, q)
        if tuple(sorted(t2)) in BYSORT:
            return (BYSORT[tuple(sorted(t2))], q)
    return None

def main(path):
    libs = json.load(open(path))
    out, stats = {}, {}
    for lib, names in libs.items():
        m = {}
        allnames = set(names) | {a for v in names.values() for a in v}
        over = PER_LIBRARY.get(lib, {})
        for n in sorted(allnames):
            r = over[n] if n in over else match(n)
            if r:
                m[n] = r[0] + ('~' if r[1] == 'close' else '')
        out[lib] = m
        stats[lib] = {'names': len(allnames), 'mapped': len(m)}
    # Material Symbols: no repo download; curated + exact names cover the common set.
    out['material'] = {k: v[0] + ('~' if v[1] == 'close' else '') for k, v in CURATED.items() if v}
    out['material'].update({n: n for n in LS if n in {'home', 'search', 'settings', 'menu', 'close', 'check', 'delete', 'edit', 'add', 'remove', 'star', 'info', 'help', 'lock', 'logout', 'login',
                                                     'download', 'upload', 'share', 'bookmark', 'folder', 'image', 'mic', 'phone', 'mail', 'send', 'save', 'refresh', 'sort', 'filter', 'list',
                                                     'code', 'terminal', 'key', 'link', 'language', 'dashboard', 'wifi', 'bluetooth', 'print', 'undo', 'redo', 'expand', 'collapse', 'pause', 'stop'}})
    res = {'version': 1, 'note': 'Other icon libraries -> LINE & STONE. "name~" = nearest LINE & STONE symbol (looks a little different).', 'libraries': out}
    json.dump(res, open(os.path.join(ROOT, 'data/aliases.json'), 'w'), separators=(',', ':'), sort_keys=True)
    print(json.dumps(stats))

if __name__ == '__main__':
    main(sys.argv[1])
