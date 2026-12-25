import { z } from "zod";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";

/**
 * The guided tours of a module through its own pages. `title` is also the
 * entry in the menus of the host, `description` says what people see and how
 * long it takes. A start opens `path`, relative to `/<slug>` of the module,
 * with `?action=<action>` when it has one; the page answers it with
 * `useRequestedAction`. Everything after the start belongs to the module:
 * the steps, continuing where somebody left and starting again. The host
 * offers tours only in demos.
 */
export const platformTours: {
  readonly id: "platform.tours";
  readonly version: 1;
  readonly kind: "meta";
  readonly isMultiple: true;
  readonly description: "Guided tours of a module that the host offers in demos.";
  readonly meta: z.ZodObject<{
    title: typeof localizedText;
    description: typeof localizedText;
    path: z.ZodString;
    action: z.ZodOptional<z.ZodString>;
  }>;
} = defineExtensionPoint({
  id: "platform.tours",
  version: 1,
  kind: "meta",
  isMultiple: true,
  description: "Guided tours of a module that the host offers in demos.",
  meta: z.object({
    title: localizedText,
    description: localizedText,
    path: z.string().startsWith("/"),
    action: z.string().min(1).optional(),
  }),
});
