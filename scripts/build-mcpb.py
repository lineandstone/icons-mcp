#!/usr/bin/env python3
"""Builds lineandstone-icons.mcpb: a one-click Claude Desktop extension (zip with manifest.json).
Usage: python3 scripts/build-mcpb.py [icon.png] -> dist/lineandstone-icons.mcpb"""
import json, os, sys, zipfile
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pkg = json.load(open(os.path.join(R, 'package.json')))
manifest = {
  "manifest_version": "0.3",
  "name": "lineandstone-icons",
  "display_name": "LINE & STONE Icon Picker",
  "version": pkg["version"],
  "description": "Search LINE & STONE line icons by meaning and insert real SVG or React/Vue code.",
  "long_description": "Your assistant finds the right icon by meaning and inserts a real one instead of drawing its own. 100 free icons work right away. If you bought LINE & STONE Icons, the full set unlocks from your download in Downloads (zip or folder), or from the folder you choose below. Everything stays on your computer.",
  "author": {"name": "LINE & STONE", "email": "lineandstoneco@gmail.com", "url": "https://lineandstoneco.com"},
  "homepage": "https://lineandstoneco.com/tools/mcp/",
  "repository": {"type": "git", "url": "https://github.com/lineandstone/icons-mcp"},
  "icon": "icon.png",
  "server": {
    "type": "node",
    "entry_point": "bin/server.js",
    "mcp_config": {"command": "node", "args": ["${__dirname}/bin/server.js"], "env": {"LS_ICONS_DIR": "${user_config.download}"}}
  },
  "user_config": {
    "download": {"type": "directory", "title": "Your LINE & STONE download (optional)",
      "description": "Only if you bought the full set and keep it outside Downloads: choose the unzipped folder. Leave empty for the free icons or a download in Downloads.",
      "multiple": False, "required": False}
  },
  "tools": [
    {"name": "search_icons", "description": "Find icons by meaning"},
    {"name": "map_icons", "description": "Map Lucide, Heroicons, Tabler, Phosphor, Feather or Material icon names to LINE & STONE"},
    {"name": "get_icon", "description": "Get one icon as SVG or React / Vue code"},
    {"name": "list_categories", "description": "List categories and what is unlocked"}
  ],
  "keywords": ["icons", "svg", "line icons", "react", "vue", "design"],
  "license": "MIT (code); free icons: Essentials CC BY 4.0, others LINE & STONE Free License 1.0; paid icons under your purchase licence",
  "compatibility": {"platforms": ["darwin", "win32", "linux"], "runtimes": {"node": ">=18.0.0"}}
}
os.makedirs(os.path.join(R, 'dist'), exist_ok=True)
out = os.path.join(R, 'dist', 'lineandstone-icons.mcpb')
icon = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'assets', 'icon.png')
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
  z.writestr('manifest.json', json.dumps(manifest, indent=2, ensure_ascii=False))
  z.write(icon, 'icon.png')
  for f in ['package.json', 'README.md', 'LICENSE', 'LICENSE-ICONS-FREE.txt']: z.write(os.path.join(R, f), f)
  for d in ['bin', 'data']:
    for n in sorted(os.listdir(os.path.join(R, d))): z.write(os.path.join(R, d, n), f'{d}/{n}')
print(out, os.path.getsize(out))
