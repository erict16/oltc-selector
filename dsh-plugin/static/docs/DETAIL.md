# OLTC selector

Ask the agent for a tap-changer type in plain words, or paste the tender line:

> Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.

The agent calls `select_tap_changer` and answers with the type, why, the cautions and the assumptions. The chat row has **Open in panel**: the right sidebar shows the selector's own web page on that duty, with every parameter, the wiring sketch and the type. Change anything there, then **Send to chat**; the agent reads the panel with `read_selector_panel` and tells you the new type.

Type names are domestic by default (VCM, VCV-G, CHVT). Say "export" for CM2, CV2, SHZVG.

- Works offline. The engine and the page are inside the plugin.
- No prices.
- Once a day it asks GitHub whether a newer version is out and only says so; it never updates itself. Set `OLTC_NO_UPDATE_CHECK=1` to turn that off.
- The type is a starting point. Get engineering confirmation before an order.
