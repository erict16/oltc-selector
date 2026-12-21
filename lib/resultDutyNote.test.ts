import { describe, expect, it } from "vitest";
import { overloadNote } from "../components/selector/autoFilled";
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
  return overloadNote("zh", review);
}

describe("result cautions", () => {
  it("does not repeat the insulation or neutral tap cautions", () => {
    expect(note("kd=auto&tap=auto_junction", "3xVCMI-500/170C-10193W")).toBeNull();
    expect(note("kd=auto&tap=neutral", "VCMIII-500Y/72.5B-10193W")).toBeNull();
  });

  it("only asks for overload details near the current limit", () => {
    const model = "VCV-GIII-350Y/72.5-10193W";
    expect(note("cm=current&a=345", model)).toContain("过载电流和持续时间");
    expect(note("cm=current&a=250", model)).toBeNull();
  });
});
