import { z } from "zod";
import { productCommandSchema } from "./productCommandSchema.ts";
import { productModuleSchema } from "./productModuleSchema.ts";
import { productNavigationEntrySchema } from "./productNavigationEntrySchema.ts";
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
   * Why the product is off, or why its last valid manifest is in use; only for the owner and the admins, absent when all is well.
   *
   * Read-only: set by the server, ignored in requests.
   */
  statusReason: z.string().optional(),
  /**
   * Whether the product is enabled for the organization. A product that is not enabled answers `404` and none of its permissions is granted; the owner and the admins see it marked as not enabled, everybody else does not see it.
   *
   * Read-only: set by the server, ignored in requests.
   */
  enabled: z.boolean().optional(),
  /**
   * Declares OAuth protected resource paths in its manifest.
   *
   * Read-only: set by the server, ignored in requests.
   */
  oauthResource: z.boolean().optional(),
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
