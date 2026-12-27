import { z } from "zod";
import type { IOrganizationPageProps } from "../interfaces/IOrganizationPageProps.ts";
import type { IType } from "../interfaces/IType.ts";
import { localizedText } from "../schemas/localizedText.ts";
import { defineExtensionPoint } from "../services/defineExtensionPoint.ts";
import { type } from "../services/type.ts";

/** One path segment, which is no path of its own below another page. */
const PATH_PATTERN = /^\/[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/**
 * Pages of modules about the installation, among the host's own pages of the
 * organization. `path` is one segment below `/organization`; a page of the host
 * at the same path wins, then the first module in registration order. The host lists the
 * page under "Platform" in the sidebar and in the command menu with `label` and
 * `icon`, and with the number of enabled products when `count` is `products`.
 * A page that needs a permission sets `isEnabled`; without it the address is
 * not found.
 */
export const platformOrganizationPages: {
  readonly id: "platform.organization.pages";
  readonly version: 1;
  readonly kind: "component";
  readonly isMultiple: true;
  readonly description: "Pages of modules among the pages of the organization.";
  readonly meta: z.ZodObject<{
    label: typeof localizedText;
    icon: z.ZodString;
    path: z.ZodString;
    count: z.ZodOptional<z.ZodEnum<{ products: "products" }>>;
  }>;
  readonly props: IType<IOrganizationPageProps>;
} = defineExtensionPoint({
  id: "platform.organization.pages",
  version: 1,
  kind: "component",
  isMultiple: true,
  description: "Pages of modules among the pages of the organization.",
  meta: z.object({
    label: localizedText,
    icon: z.string().min(1),
    path: z.string().regex(PATH_PATTERN),
    count: z.enum(["products"]).optional(),
  }),
  props: type<IOrganizationPageProps>(),
});
