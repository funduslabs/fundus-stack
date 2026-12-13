// The extension point of the vault note "Module SDK", as in
// packages/mcp-gateway-contracts/src/extensionPoints/serverTabs.ts.
import { defineExtensionPoint, localizedText, type } from "@funduslabs/module-sdk";
import { z } from "zod";

export const serverTabs = defineExtensionPoint({
  id: "mcp-gateway.server.tabs",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Tabs on the page of an MCP server.",
  meta: z.object({ label: localizedText }),
  props: type<{ serverId: string }>(),
});
