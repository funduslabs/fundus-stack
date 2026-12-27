import { z } from "zod";
import type { IType } from "../interfaces/IType.ts";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * Sections of modules with settings for the whole organization. The host
 * shows those of all modules on its page "Product Settings", each under its
 * `title` and optional `description`; the component gets no props. A section that needs a permission
 * sets `isEnabled`.
 */
export const platformOrganizationSettingsSections: {
  readonly id: "platform.organization-settings.sections";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Sections of modules on the product settings page of the host.";
  readonly meta: z.ZodObject<{
    title: z.ZodObject<{
      en: z.ZodString;
      de: z.ZodString;
    }>;
    description: z.ZodOptional<
      z.ZodObject<{
        en: z.ZodString;
        de: z.ZodString;
      }>
    >;
  }>;
  readonly props: IType<Record<string, never>>;
} = defineExtensionPoint({
  id: "platform.organization-settings.sections",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Sections of modules on the product settings page of the host.",
  meta: z.object({ title: localizedText, description: localizedText.optional() }),
  props: type<Record<string, never>>(),
});
