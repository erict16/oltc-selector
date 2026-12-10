import type { Metadata } from "next";
import { McpGuide } from "@/components/McpGuide";

export const metadata: Metadata = {
  title: "MCP · OLTC Selector",
  description:
    "oltc-mcp puts the tap-changer selector into an in-house agent platform: one file or a Docker image, no network, no prices.",
};

export default function McpPage() {
  return <McpGuide />;
}
