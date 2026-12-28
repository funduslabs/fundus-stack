import { z } from "zod";

/**
 * Query parameters of `listTeams` (GET /organization/teams).
 */
export const listTeamsQuerySchema = z.object({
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
  "filter[search]": z.string().min(2).optional(),
  /**
   * Teams whose name contains the text, or that have a direct member (user or service account) whose name or email does.
   */
  "filter[nameOrMember]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`, `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Subteams of these teams (comma-separated ids); `null` for top-level teams.
   */
  "filter[parent]": z.string().optional(),
  /**
   * Exact match, comma-separated values match any (SCIM groups).
   */
  "filter[externalId]": z.string().optional(),
  /**
   * Connector ids, comma-separated; `null` for teams managed in the platform.
   */
  "filter[managedBy]": z.string().optional(),
  /**
   * Relationships: `members`, `parent`, `subteams`, `roles`, `permissions`.
   */
  include: z.string().optional(),
  "fields[teams]": z.string().optional(),
});
