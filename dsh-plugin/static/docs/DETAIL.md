# OLTC selector

Ask the agent for a tap-changer type in plain words, or paste the tender line:

> Pick an OLTC: 25MVA 110±8x1.25%/10.5kV YNd11, tapped at the HV neutral.

The agent calls `select_tap_changer` and answers with the type, why, the cautions and the assumptions. The right sidebar opens by itself on the selector's own web page for that duty, with every parameter, the wiring sketch and the type, in the chat's language; each new pick moves it. **Open in panel** on a chat row opens that one again. Change anything there, then **Send to chat**; the agent reads the panel with `read_selector_panel` and tells you the new type.

The type comes with both names: domestic first (VCM, VCV-G, CHVT), the export name (CM2, CV2, SHZVG) in brackets. The panel shows the domestic name.

- Works offline. The engine and the page are inside the plugin.
- No prices.
- Updates come through the Plugins page of DeepSeek Harness; the plugin itself never goes online.
- The type is a starting point. Get engineering confirmation before an order.
