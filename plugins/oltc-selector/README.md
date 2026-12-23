# OLTC Selector plugin

The oltc-selector MCP server and a skill that tells the agent when and how to use it, as one plugin for Claude Code, Codex, WorkBuddy (CodeBuddy) and Google Antigravity. The server runs on your computer through `npx` (Node 22.12 or later); the duty is not sent anywhere. In the Claude Code desktop app each result also opens the selector page in the sidebar; that page loads no visit statistics. No prices.

From npm, no git or GitHub needed (a terminal with Node.js 22.12+; npm mirrors work). Start a new chat afterwards:

- Claude Code: `npx -y oltc-selector@latest setup claude`
- Codex: `npx -y oltc-selector@latest setup codex`
- WorkBuddy / CodeBuddy: `npx -y oltc-selector@latest setup workbuddy`, then type the two lines it prints in the chat.
- Antigravity: `npx -y oltc-selector@latest setup antigravity`

The plugin is copied to `~/.oltc-selector/market`; keep that folder. Run the same line again to update.

From GitHub instead: `claude plugin marketplace add erict16/oltc-selector` then `claude plugin install oltc-selector@oltc-selector`; `codex plugin marketplace add erict16/oltc-selector` then `codex plugin add oltc-selector@oltc-selector`.

See https://oltc-selector.vercel.app/plugin/. For reference only. Confirm with engineering before finalizing the order specification.
