import { z } from "zod";
import { timestampSchema } from "../../../schemas/timestampSchema.ts";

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
   * @example null, "019a2f64-7c1e-7b3a-9f2d-5c8e1a4b6d71"
   */
  managedBy: z.string().nullable().optional(),
  /**
   * What the team holds, in numbers: direct members (users and service accounts), direct subteams the caller may see, and the roles and permissions it confers on its members, those inherited from the teams above it included. `roles` and `permissions` are absent without `platform.view_access`. Only in the list of teams.
   *
   * Read-only: set by the server, ignored in requests.
   */
  counts: z
    .object({
      members: z.number().int().min(0),
      subteams: z.number().int().min(0),
      roles: z.number().int().min(0).optional(),
      permissions: z.number().int().min(0).optional(),
    })
    .optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  createdAt: timestampSchema.optional(),
  /**
   * Read-only: set by the server, ignored in requests.
   */
  updatedAt: timestampSchema.optional(),
});
