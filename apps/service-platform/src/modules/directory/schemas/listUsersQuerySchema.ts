import { z } from "zod";

/**
 * Query parameters of `listUsers` (GET /organization/users).
 */
export const listUsersQuerySchema = z.object({
  /**
   * @default 50
   */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /**
   * Cursor from `links.next`.
   */
  "page[after]": z.string().optional(),
  /**
   * Cursor from `links.prev`.
   */
  "page[before]": z.string().optional(),
  /**
   * `true` counts the resources of all pages into `meta.page.total`.
   */
  "page[total]": z.enum(["true", "false"]).optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[id]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[email]": z.string().optional(),
  "filter[search]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `displayName`, `email`, `createdAt`, `lastSignInAt`.
   */
  sort: z.string().optional(),
  /**
   * Exact match, comma-separated values match any. How a provisioning connector (SCIM) finds the user of an identity-provider record.
   */
  "filter[externalId]": z.string().optional(),
  /**
   * Connector ids, comma-separated; `null` for users managed in the platform.
   */
  "filter[managedBy]": z.string().optional(),
  /**
   * Users a role is assigned to directly (comma-separated role ids).
   */
  "filter[role]": z.string().optional(),
  /**
   * Relationships: `teams`, `roles`, `permissions`.
   */
  include: z.string().optional(),
  "fields[users]": z.string().optional(),
});
