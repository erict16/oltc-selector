import { expect, it } from "vitest";
import { agentGuide } from "./i18nAgents";
import { LANG_OPTIONS } from "./i18n";

it("provides plugin copy controls and engineering note in every language", () => {
  for (const {id} of LANG_OPTIONS) {
    const {copy, copied, limit} = agentGuide(id);
    expect(copy.length).toBeGreaterThan(0);
    expect(copied).not.toBe(copy);
    expect(limit.length).toBeGreaterThan(10);
  }
});
