import type { Metadata } from "next";
import { DshGuide } from "@/components/DshGuide";

export const metadata: Metadata = {
  title: "DeepSeek Harness plugin · OLTC Selector",
  description:
    "The tap-changer selector as a DeepSeek Harness plugin: the agent picks the type and the web page opens beside the chat. Offline, no prices.",
};

export default function DshPage() {
  return <DshGuide />;
}
