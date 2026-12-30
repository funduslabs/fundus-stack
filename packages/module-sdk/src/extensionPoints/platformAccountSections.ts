import { z } from "zod";
import type { IType } from "../interfaces/IType.ts";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/**
 * Sections of modules with what one person decides for themselves, never
 * for others. The host shows those of all modules in the area "Profile"
 * of the account (`?account=profile`), each under its `title` and optional `description`; the
 * component gets no props. Every user has the area, so a section that needs a
 * permission sets `isEnabled`.
 */
export const platformAccountSections: {
  readonly id: "platform.account.sections";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Sections of modules on the profile page of the user.";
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
  id: "platform.account.sections",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Sections of modules on the profile page of the user.",
  meta: z.object({ title: localizedText, description: localizedText.optional() }),
  props: type<Record<string, never>>(),
});
