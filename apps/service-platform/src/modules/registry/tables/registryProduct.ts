import { jsonb, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../../tables/platformSchema.ts";
import type { IProductManifest } from "../../../interfaces/IProductManifest.ts";
import type { IProductStatus } from "../../../interfaces/IProductStatus.ts";

/**
 * What the registry last read from each configured product. Like
 * `tenancy_tenant` it has no `tenant_id` and no row-level security: a
 * product belongs to the installation. The last manifest that fitted is
 * kept while a product is unreachable, so it stays in use and its
 * permissions and SpiceDB definitions stay in the schema across restarts.
 */
export const registryProduct = platformSchema.table("registry_product", {
  /** The product slug. */
  slug: text("slug").primaryKey(),
  /** The outcome of the last read. */
  status: text("status").$type<IProductStatus>().notNull(),
  /** The last manifest that fitted; null if none ever did. */
  manifest: jsonb("manifest").$type<IProductManifest>(),
  /** Why the product is off, or why its last manifest is in use; null when all is well. */
  reason: text("reason"),
  /** When the manifest was read last. */
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
});
