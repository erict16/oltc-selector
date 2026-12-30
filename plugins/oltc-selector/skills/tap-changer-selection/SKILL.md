---
name: tap-changer-selection
description: Pick or check an on-load (OLTC) or off-circuit (OCTC) tap-changer type for a power transformer or shunt reactor with the oltc-selector tools. Use when the user gives transformer data (MVA, kV ratio with ±N×x%, vector group, where the tap changer sits) or a tender line and asks which tap changer, 有载开关, 无载开关, 无励磁分接开关 or 分接开关选型; or asks what a type string such as VCV-GIII-350Y/72.5-10193W or CM2III-500Y/72.5B-10193W means or whether it exists.
---

# Tap-changer selection

**Call `selection_guide` first, once per chat, and follow it.** It says how to read the customer's data, judge the result and explain it. It comes with the engine, so it is always the current version; where it differs from this file, it wins.

Then use the tools: `select_tap_changer` picks a type, `explain_type` checks one, `read_selector_panel` reads the form a user sends back from the panel (`web=…`).

These hold even when the guide cannot be read:

- The type always comes from the tools. Never build one yourself, from memory or from a catalogue on the web.
- On a form with tick boxes, a value counts only when its own box is ticked. If the ticks are missing or unclear, ask.
- Pass what is written, as written. Leave out what is not stated.
- Never change the customer's data, lower a requirement or drop a value to get a type. No type is an answer too.
- What was not checked is "not checked", never "meets". Pass on every caution.
- For reference only: engineering confirms the type before the order.

## If the tools are missing

Start a new chat. If they are still missing, or `selection_guide` is, run the line for the app, then start a new chat:

- Claude Code: `npx -y oltc-selector@latest setup claude`
- Codex: `npx -y oltc-selector@latest setup codex`
- Antigravity: `npx -y oltc-selector@latest setup antigravity`
- WorkBuddy / CodeBuddy: `npx -y oltc-selector@latest setup workbuddy` (then type the two printed `/plugin` lines in chat)
