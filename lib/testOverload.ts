import { overloadBaseA, setOverloadTimes, type FormState } from "./formState";

/** For tests: 过载倍数 that comes to these amps, and back. */
export const withOverloadA = (f: FormState, amps: number): FormState => setOverloadTimes(f, amps ? amps / (overloadBaseA(f) ?? 1) : 0);
export const overloadOf = (f: FormState): number => Math.round(f.overloadTimes * (overloadBaseA(f) ?? 1) * 10) / 10;
