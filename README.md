# LINE & STONE Icons — MCP server

Let your AI coding assistant find the right icon by meaning and insert a real one — no hand-drawn SVG, no guessing names.

Ask *"add a pause button to each agent card"* and your assistant searches LINE & STONE, picks `agent-pause`, and pastes the SVG (or `<LsAgentPause />` if you use our React / Vue package).

- **Line icons on one 24 px grid**, round caps and joins, in **1, 1.25 and 1.5 px** strokes.
- **Search by meaning**: names, natural English titles and keywords for every icon.
- **100 free icons** work right away, no account, no API key.
- **The full set** (1,877 icons in 17 categories, including AI & Agents and Oriental Living) unlocks from the download you already bought — locally, offline.
- Works with Cursor, Claude Code, Claude Desktop, VS Code (Copilot agent mode), Windsurf and any MCP client.

Requires Node.js 18 or later.

## Install

### Claude Code
```bash
claude mcp add lineandstone-icons -- npx -y @lineandstone/icons-mcp
```

### Cursor
`.cursor/mcp.json` in your project (or `~/.cursor/mcp.json` for all projects):
```json
{
  "mcpServers": {
    "lineandstone-icons": { "command": "npx", "args": ["-y", "@lineandstone/icons-mcp"] }
  }
}
```

### VS Code (Copilot agent mode)
`.vscode/mcp.json`:
```json
{
  "servers": {
    "lineandstone-icons": { "type": "stdio", "command": "npx", "args": ["-y", "@lineandstone/icons-mcp"] }
  }
}
```

### Claude Desktop / Windsurf / others
Add the same `command` and `args` to the client's MCP configuration (`claude_desktop_config.json`, `~/.codeium/windsurf/mcp_config.json`, …).

## Unlock the full set (buyers)

Unzip your LINE & STONE download (any tier — Basic, Pro or Team / Dev) and point `LS_ICONS_DIR` at the folder:

```json
{
  "mcpServers": {
    "lineandstone-icons": {
      "command": "npx",
      "args": ["-y", "@lineandstone/icons-mcp"],
      "env": { "LS_ICONS_DIR": "/Users/you/Downloads/lineandstone-icons-team-v1.1.0" }
    }
  }
}
```
Claude Code: `claude mcp add lineandstone-icons -e LS_ICONS_DIR=/path/to/download -- npx -y @lineandstone/icons-mcp`

Windows paths work too, e.g. `C:\\Users\\you\\Downloads\\lineandstone-icons-team-v1.1.0`.

Icons are read from your own disk. Nothing is uploaded, and the tool never contacts our servers.

Check your setup: `LS_ICONS_DIR=/path/to/download npx -y @lineandstone/icons-mcp --check`

**Team / Dev:** if `@lineandstone/icons-react` or `@lineandstone/icons-vue` is in your project's `package.json`, the tool returns component code (`<LsAgentPause size={20} strokeWidth={1} />`) instead of inline SVG.

## What your assistant can do

| Tool | What it does |
|---|---|
| `search_icons` | Find icons by meaning ("checkout basket", "low battery", "stop the agent"); shows whether each is free, licensed or locked |
| `get_icon` | Return one icon as SVG (1 / 1.25 / 1.5 px, any size) or React / Vue usage |
| `list_categories` | List categories and how many icons you can use |

Locked icons return a preview and a link instead of artwork, so your assistant won't fake one.

## Licences

- **Code**: MIT (see `LICENSE`).
- **Free icons**: free for personal and commercial projects, **credit required** — add `Icons by LINE & STONE - lineandstoneco.com` to your README or credits. No resale or redistribution as icons, no logos, no AI training. Full terms: `LICENSE-ICONS-FREE.txt`.
- **Paid icons**: never shipped in this package; they stay under the licence you bought. Get the full set at [lineandstoneco.com](https://lineandstoneco.com/pricing/?utm_source=github&utm_medium=readme&utm_campaign=icons-mcp).

LINE & STONE — From stone to work. · lineandstoneco@gmail.com
