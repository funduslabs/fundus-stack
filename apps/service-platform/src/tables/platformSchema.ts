import { pgSchema } from "drizzle-orm/pg-core";

/**
 * The PostgreSQL schema of service-platform. Every table
 * of the service lives in it, named `<module>_<entity>` (`tenancy_tenant`).
 */
export const platformSchema = pgSchema("platform");
