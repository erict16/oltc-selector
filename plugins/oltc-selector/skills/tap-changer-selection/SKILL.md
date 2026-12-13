---
name: tap-changer-selection
description: Pick or check an on-load (OLTC) or off-circuit (OCTC) tap-changer type for a power transformer or shunt reactor with the oltc-selector tools. Use when the user gives transformer data (MVA, kV ratio with ±N×x%, vector group, where the tap changer sits) or a tender line and asks which tap changer, 有载开关, 无载开关, 无励磁分接开关 or 分接开关选型; or asks what a type string such as VCV-GIII-350Y/72.5-10193W or CM2III-500Y/72.5B-10193W means or whether it exists.
---

# Tap-changer selection

Call the `select_tap_changer` tool of the oltc-selector MCP server. Never work the type out yourself, from memory or from a catalogue on the web: only the tool's answer counts.

1. Pass the user's tender line as `line` when there is one (e.g. `25MVA 110±8x1.25%/10.5kV YNd11`), plus `tap` (neutral or line), `winding` for a delta line end, and anything else the user said: off-circuit (`octc`), dry-type or on-tank `mount`, oil `medium`, `series` for an off-circuit wiring (VIII = 串并联), `phases` for a two-phase or single-phase switch.
2. A single-phase transformer: write "single-phase" in `line` with the line-to-line kV (`75MVA 230/√3±8x1.25%/13.8kV single-phase`).
3. A shunt reactor above 72.5 kV: leave `mount` out, Mvar as `mva`, `tap` neutral.
4. If the tool refuses, read its error: it names the flag to change. Fix that one parameter and call again.

Answer with the type (both names, as the tool gives them), why, every caution and every assumption, then ask about any assumption that may be wrong. Use `explain_type` to read or check a type string. No prices. End with: the type is a starting point; get engineering confirmation before an order.
