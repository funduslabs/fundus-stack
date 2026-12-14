import { z } from "zod";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";

/**
 * The entries of a module in the navigation of the host. `path` is relative
 * to `/<slug>` of the module and starts with `/`; `icon` is the name of an
 * icon of the UI kit.
 */
export const platformNavigationItems: {
  readonly id: "platform.navigation.items";
  readonly version: 1;
  readonly kind: "meta";
  readonly isMultiple: true;
  readonly description: "Entries of a module in the navigation of the host.";
  readonly meta: z.ZodObject<{
    label: z.ZodObject<{
      en: z.ZodString;
      de: z.ZodString;
    }>;
    icon: z.ZodString;
    path: z.ZodString;
  }>;
} = defineExtensionPoint({
  id: "platform.navigation.items",
  version: 1,
  kind: "meta",
  isMultiple: true,
  description: "Entries of a module in the navigation of the host.",
  meta: z.object({ label: localizedText, icon: z.string().min(1), path: z.string().startsWith("/") }),
});
