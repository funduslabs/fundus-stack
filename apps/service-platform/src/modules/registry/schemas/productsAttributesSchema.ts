import { z } from "zod";
import { productCommandSchema } from "./productCommandSchema.ts";
import { productModuleSchema } from "./productModuleSchema.ts";
import { productNavigationEntrySchema } from "./productNavigationEntrySchema.ts";
import { productPlanSchema } from "./productPlanSchema.ts";
import { productSlotFillSchema } from "./productSlotFillSchema.ts";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/**
 * The OpenAPI component `ProductsAttributes`.
 */
export const productsAttributesSchema = z.object({
  /**
   * Read-only: set by the server, ignored in requests.
   */
  name: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  description: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  version: z.string().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  status: z.enum(["available", "incompatible", "unreachable"]).optional(),
  /**
   * Declares OAuth protected resource paths in its manifest.
   *
   * Read-only: set by the server, ignored in requests.
   */
  oauthResource: z.boolean().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  plans: z.array(productPlanSchema).optional(),
  /**
   * Plan id used when an acquisition names none.
   *
   * Read-only: set by the server, ignored in requests.
   */
  defaultPlan: z.string().optional(),
  /**
   * The name in every language of the manifest; absent until a manifest was read.
   *
   * Read-only: set by the server, ignored in requests.
   */
  localizedName: localizedTextSchema.optional(),
  /**
   * What the host loads, for a product the caller may use; `null` otherwise.
   *
   * Read-only: set by the server, ignored in requests.
   */
  module: productModuleSchema.nullable().optional(),
  /**
   * The navigation entries the caller may see.
   *
   * Read-only: set by the server, ignored in requests.
   */
  navigation: z.array(productNavigationEntrySchema).optional(),
  /**
   * The commands of the host's command menu the caller may see.
   *
   * Read-only: set by the server, ignored in requests.
   */
  commands: z.array(productCommandSchema).optional(),
  /**
   * The slot fills the caller may see.
   *
   * Read-only: set by the server, ignored in requests.
   */
  slotFills: z.array(productSlotFillSchema).optional(),
});
