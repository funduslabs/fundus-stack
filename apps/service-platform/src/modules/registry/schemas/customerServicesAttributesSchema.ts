import { z } from "zod";
import { declaredSecretSchema } from "./declaredSecretSchema.ts";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";
import { customerServiceSlugSchema } from "./customerServiceSlugSchema.ts";

/**
 * The OpenAPI component `CustomerServicesAttributes`.
 */
export const customerServicesAttributesSchema = z.object({
  slug: customerServiceSlugSchema.optional(),
  name: z.string().min(1).max(100).optional(),
  url: z.url().max(2048).optional(),
  certificateAuthority: z.string().min(1).max(65536).optional(),
  status: z.enum(["active", "disabled"]).optional(),
  /**
   * What the platform's last reading of the manifest at `<url>/.well-known/fundus-manifest` gave: `pending` until the first, `valid`, `invalid` or `unreachable`. While it is `invalid` or `unreachable`, the last valid manifest stays in use; a service that never had a valid one stays off.
   *
   * Read-only: set by the server, ignored in requests.
   */
  manifestState: z.enum(["pending", "valid", "invalid", "unreachable"]).optional(),
  /**
   * Why the last reading was `invalid` or `unreachable`; `null` otherwise.
   *
   * Read-only: set by the server, ignored in requests.
   */
  manifestReason: z.string().nullable().optional(),
  /**
   * When a valid manifest was last fetched; `null` until one was.
   *
   * Read-only: set by the server, ignored in requests.
   */
  manifestFetchedAt: timestampSchema.nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
  /** The secrets the manifest of the service declares, for an admin to bind. */
  declaredSecrets: z.array(declaredSecretSchema).optional(),
});
