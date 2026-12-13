import { z } from "zod";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";

/**
 * The commands of a module in the command menu of the host (⌘K or Ctrl+K). A
 * command opens `path`, relative to `/<slug>` of the module, with
 * `?action=<action>` when it has one; the page answers it with
 * `useRequestedAction`. `keywords` are further words the search matches.
 */
export const platformCommands = defineExtensionPoint({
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
