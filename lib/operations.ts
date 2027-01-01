/**
 * Operations a day on a furnace, or any duty that switches all day. One place
 * for the caution beside a type and for the rules the agent reads
 * (`lib/selectionGuide.ts`), so the two never say different things.
 */
export const OPS_LIGHT = { over: 50, not: ["cvt", "cz", "cv"] };
export const OPS_HEAVY = { over: 200, only: ["cm2", "shzv", "shzvg"] };
export const OPS_ENGINEER = { over: 500 };

/** The first limit that the type shown meets. No count is asked for on the page, so nothing is ruled out here. */
export function operationsNote(seriesId: string, code: string): { en: string; zh: string } {
  const ask = { en: "give the number of operations a day.", zh: "请确认每天操作次数。" };
  if (OPS_LIGHT.not.includes(seriesId)) return {
    en: `Above ${OPS_LIGHT.over} operations a day a furnace does not take ${code}: ${ask.en}`,
    zh: `电炉变每天操作超过 ${OPS_LIGHT.over} 次不能用 ${code}，${ask.zh}`,
  };
  if (!OPS_HEAVY.only.includes(seriesId)) return {
    en: `Above ${OPS_HEAVY.over} operations a day a furnace takes only CM2, SHZV or SHZVG: ${ask.en}`,
    zh: `电炉变每天操作超过 ${OPS_HEAVY.over} 次只用 CM2、SHZV 或 SHZVG，${ask.zh}`,
  };
  return {
    en: `Above ${OPS_ENGINEER.over} operations a day an engineer has to verify the type on a furnace: ${ask.en}`,
    zh: `电炉变每天操作超过 ${OPS_ENGINEER.over} 次须由工程师核对，${ask.zh}`,
  };
}
