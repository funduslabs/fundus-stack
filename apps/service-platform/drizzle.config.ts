import { defineConfig } from "drizzle-kit";

/**
 * Drizzle Kit configuration: `pnpm db:generate` compares the tables in
 * `src/**\/tables/` with `migrations/` and writes the next migration.
 */
export default defineConfig({
  dialect: "postgresql",
  schema: ["./src/tables/*.ts", "./src/shared/**/tables/*.ts", "./src/modules/**/tables/*.ts"],
  out: "./migrations",
  schemaFilter: ["platform"],
});
