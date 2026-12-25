import { describe, expect, it } from "vitest";
import { dutyReminder } from "../components/selector/autoFilled";
import { reviewDuty } from "./dutyReview";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";

function note(hash: string, model: string) {
  const { form } = decodeForm(hash);
  const sized = formSelectInput(form);
  if (!sized.ok) throw new Error("Expected a valid duty");
  const { input, duty } = sized;
  const review = reviewDuty(input, model, "zh", duty.umAssumed, !!duty.common || !!duty.junctionMv);
  expect(review).toBeTruthy();
  return dutyReminder("zh", review, form, duty);
}

describe("result cautions", () => {
  it("shows top badge only for actionable autotransformer earth-Um assumptions below HV class", () => {
    expect(note("kd=auto&tap=auto_junction", "3xVCMI-500/170C-10193W")).toEqual({ show: true, overload: null });
    expect(note("kd=auto&tap=auto_junction&um=170", "3xVCMI-500/170C-10193W").show).toBe(false);
    // Low-voltage 66/33 kV auto already takes full HV class 72.5 kV — no badge.
    expect(note("kd=auto&tap=auto_junction&hv=66&mv=33", "3xVCMI-500/72.5B-10193W").show).toBe(false);
    // Neutral-end variable flux stays in bottom cautions, never a stuck top badge.
    expect(note("kd=auto&tap=neutral", "VCMIII-500Y/72.5B-10193W")).toEqual({ show: false, overload: null });
  });

  it("keeps overload reminder in cautions without duplicating the top badge", () => {
    const model = "VCV-GIII-350Y/72.5-10193W";
    const near = note("cm=current&a=345", model);
    expect(near.show).toBe(false);
    expect(near.overload).toContain("过载电流和持续时间");
    expect(note("cm=current&a=250", model)).toEqual({ show: false, overload: null });
  });
});
