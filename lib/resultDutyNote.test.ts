import { describe, expect, it } from "vitest";
import { dataTag } from "../components/selector/autoFilled";
import { reviewDuty } from "./dutyReview";
import { formSelectInput } from "./formState";
import { decodeForm } from "./formUrl";

function note(hash: string, model: string) {
  const { form } = decodeForm(hash);
  const sized = formSelectInput(form);
  if (!sized.ok) throw new Error("Expected a valid duty");
  const { input, duty } = sized;
  const review = reviewDuty(input, model, "zh", duty.umAssumed, !!duty.common);
  expect(review).toBeTruthy();
  return dataTag("zh", review, !!duty.common, form.kind === "auto" && form.tapPoint !== "neutral" && duty.umAssumed);
}

describe("result duty note", () => {
  it("only asks for the assumed earth withstand at a junction", () => {
    const hash = "kd=auto&tap=auto_junction";
    const model = "3xVCMI-500/170C-10193W";
    expect(note(hash, model)?.rows.map((r) => r.item)).toEqual([2]);
    expect(note(hash + "&um=170", model)).toBeNull();
  });

  it("asks for the winding diagram and tap table for a neutral estimate", () => {
    const tag = note("kd=auto&tap=neutral", "VCMIII-500Y/72.5B-10193W");
    expect(tag?.rows.map((r) => r.item)).toEqual([0, 1]);
  });

  it("only asks for overload details near the current limit", () => {
    const model = "VCV-GIII-350Y/72.5-10193W";
    expect(note("cm=current&a=345", model)?.rows.map((r) => r.item)).toEqual([4]);
    expect(note("cm=current&a=250", model)).toBeNull();
  });
});
