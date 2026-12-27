import { z } from "zod";
import { declaredSecretSchema } from "./declaredSecretSchema.ts";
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
  isEnabled: z.boolean().optional(),
  /**
   * Declares OAuth protected resource paths in its manifest.
   *
   * Read-only: set by the server, ignored in requests.
   */
  isOAuthResource: z.boolean().optional(),
  /**
   * The name in every language of the manifest; absent until a manifest was read.
   *
   * Read-only: set by the server, ignored in requests.
   */
  localizedName: localizedTextSchema.optional(),
  /**
   * The product's page on the public website, from its manifest; absent when it names none.
   *
   * Read-only: set by the server, ignored in requests.
   */
  websiteUrl: z.url().optional(),
  /** The secrets the manifest of the service declares, for an admin to bind. */
  declaredSecrets: z.array(declaredSecretSchema).optional(),
});
