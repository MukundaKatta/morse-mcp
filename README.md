# morse-mcp

[![npm](https://img.shields.io/npm/v/@mukundakatta/morse-mcp.svg)](https://www.npmjs.com/package/@mukundakatta/morse-mcp)
[![mcp](https://img.shields.io/badge/protocol-MCP-blue.svg)](https://modelcontextprotocol.io)

MCP server: encode/decode International Morse code (ITU-R M.1677-1). A-Z,
0-9, plus the standard punctuation set. No deps.

## Tools

- `encode` — `"SOS"` → `"... --- ..."`
- `decode` — `"... --- ..."` → `"SOS"`

Letters are separated by a space; words by ` / `.

## Configure

```json
{ "mcpServers": { "morse": { "command": "npx", "args": ["-y", "@mukundakatta/morse-mcp"] } } }
```

## License

MIT.
