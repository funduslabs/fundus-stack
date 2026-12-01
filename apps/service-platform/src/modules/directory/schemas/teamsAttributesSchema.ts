import { z } from "zod";
import { timestampSchema } from "../../../shared/schemas/timestampSchema.ts";

/**
 * The OpenAPI component `TeamsAttributes`.
 */
export const teamsAttributesSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(500).optional(),
  /**
   * Id of the group in an identity provider (SCIM `externalId`), unique within the organization. Set by the connector, or by admins while `managedBy` is null.
   */
  externalId: z.string().max(255).nullable().optional(),
  /**
   * `null`, or the id of the connector (SCIM, Fundus Cloud) that maintains this team. Fields it maintains are locked (409 `managed_externally`); admins can only set it to `null` to release the team.
   *
   * Read-only: set by the server, ignored in requests.
   *
   * @example null, "con_8sKd2Lw1"
   */
  managedBy: z.string().nullable().optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
