import { z } from "zod";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";

/**
 * The commands of a module in the command menu of the host (⌘K or Ctrl+K). A
 * command opens `path`, relative to `/<slug>` of the module, with
 * `?action=<action>` when it has one; the page answers it with
 * `useRequestedAction`. `keywords` are further words the search matches.
 */
export const platformCommands: {
  readonly id: "platform.command-menu.commands";
  readonly version: 1;
  readonly kind: "meta";
  readonly isMultiple: true;
  readonly description: "Commands of a module in the command menu of the host.";
  readonly meta: z.ZodObject<{
    label: z.ZodObject<{
      en: z.ZodString;
      de: z.ZodString;
    }>;
    icon: z.ZodString;
    path: z.ZodString;
    action: z.ZodOptional<z.ZodString>;
    keywords: z.ZodOptional<
      z.ZodObject<{
        en: z.ZodString;
        de: z.ZodString;
      }>
    >;
  }>;
} = defineExtensionPoint({
  id: "platform.command-menu.commands",
  version: 1,
  kind: "meta",
  isMultiple: true,
  description: "Commands of a module in the command menu of the host.",
  meta: z.object({
    label: localizedText,
    icon: z.string().min(1),
    path: z.string().startsWith("/"),
    action: z.string().min(1).optional(),
    keywords: localizedText.optional(),
  }),
});
