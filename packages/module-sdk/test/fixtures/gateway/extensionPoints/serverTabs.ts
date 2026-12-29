// The extension point of the vault note "Module SDK", as in
// packages/gateway-sdk/src/modules/extensionPoints/extensionPoints/serverTabs.ts.
import { defineExtensionPoint, localizedText, type, type IType } from "@fundusstack/module-sdk";
import { z } from "zod";

export const serverTabs: {
  readonly id: "gateway.server.tabs";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Tabs on the page of an MCP server.";
  readonly meta: z.ZodObject<{
    label: z.ZodObject<{
      en: z.ZodString;
      de: z.ZodString;
    }>;
  }>;
  readonly props: IType<{
    serverId: string;
  }>;
} = defineExtensionPoint({
  id: "gateway.server.tabs",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Tabs on the page of an MCP server.",
  meta: z.object({ label: localizedText }),
  props: type<{ serverId: string }>(),
});
