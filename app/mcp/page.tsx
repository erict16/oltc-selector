import type { Metadata } from "next";
import { MovedTo } from "@/components/MovedTo";

export const metadata: Metadata = {
  title: "AI Agent Plugin · OLTC Selector",
  robots: { index: false },
};

/** Moved to /plugin/ (2026-12-15); kept because published plugins link here. */
export default function Moved() {
  return <MovedTo path="/plugin/" />;
}
