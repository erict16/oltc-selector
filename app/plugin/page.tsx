import type { Metadata } from "next";
import { DshGuide } from "@/components/DshGuide";

export const metadata: Metadata = {
  title: "AI Agent Plugin · OLTC Selector",
  description:
    "Use OLTC Selector inside DeepSeek Harness, Kimi Code, WorkBuddy, Claude Code, Codex, Antigravity, or any MCP agent: copy one line and send it to your AI. Offline package for DeepSeek Harness. No prices.",
};

/** The AI 选型插件 page. It lived at /dsh/ and /mcp/ until 2026-12-15 (Eric:
 *  "页面现在还是叫 DSH" → move everything to /plugin/); those now forward here. */
export default function PluginPage() {
  return <DshGuide />;
}
