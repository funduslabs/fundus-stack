import { z } from "zod";
import { referencesFilterSchema } from "./referencesFilterSchema.ts";

/** Query parameters of `listSecretBindings` (GET /secret-bindings). */
export const listSecretBindingsQuerySchema = z.object({
  /** @default 50 */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Ids of secrets, comma-separated. */
  "filter[secret]": z.string().optional(),
  /** References of secrets, comma-separated. */
  "filter[reference]": referencesFilterSchema.optional(),
  /** Service accounts, comma-separated: the slug of a service, or the id of a customer service's account. */
  "filter[consumer]": z.string().optional(),
  /** Objects of the service, comma-separated, such as `mcp_gateway/server:123`. */
  "filter[object]": z.string().optional(),
  /** Comma-separated, `-` for descending. Fields: `createdAt`. */
  sort: z.string().optional(),
  /** The attributes of `secret-bindings` to return. */
  "fields[secret-bindings]": z.string().optional(),
});
