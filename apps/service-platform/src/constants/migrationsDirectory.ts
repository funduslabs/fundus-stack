import { resolve } from "node:path";

/**
 * The Drizzle migrations the service applies at start: `migrations/` in the
 * working directory, where the image puts it next to `.output/`.
 */
export const migrationsDirectory = resolve("migrations");
