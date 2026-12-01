import { z } from "zod";

/**
 * Query parameters of `listInvitations` (GET /organization/invitations).
 */
export const listInvitationsQuerySchema = z.object({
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
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[email]": z.string().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `createdAt`, `expiresAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `invitedBy`.
   */
  include: z.string().optional(),
  "fields[invitations]": z.string().optional(),
});
