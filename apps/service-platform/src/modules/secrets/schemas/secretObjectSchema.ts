import { z } from "zod";

/**
 * An object of a service, as SpiceDB names it: `<definition>:<id>`, such as
 * `mcp_gateway/server:123`.
 */
export const secretObjectSchema = z
  .string()
  .max(300)
  .regex(/^[a-z][a-z0-9_]*(?:\/[a-z][a-z0-9_]*)*:[A-Za-z0-9_|=+/-]+$/u, "Use <definition>:<id>.");
