# Security policy

## Supported versions

Only the latest release on npm (`@lineandstone/icons-mcp`) receives security fixes.

| Version | Supported |
|---|---|
| 0.3.x (latest) | Yes |
| < 0.3 | No — please update: `npx -y @lineandstone/icons-mcp@latest` |

## Reporting a vulnerability

Please report security issues **privately** by email to **lineandstoneco@gmail.com** (subject: "Security: icons-mcp"). Do not open a public issue for a suspected vulnerability.

Include what you found, how to reproduce it and the version you used. You will get a reply within 5 working days. Once a fix is released, we will credit you in the release notes if you wish.

## Scope

The server runs locally over stdio, makes no network requests and has no runtime dependencies. It only reads the icon data shipped in the package and, if you bought the full set, your own downloaded LINE & STONE zip or folder (read-only). The optional `setup` command writes only the MCP config files of the apps you choose, and backs each one up first. Reports about reading files outside those locations, writing files, or running code are especially welcome.
