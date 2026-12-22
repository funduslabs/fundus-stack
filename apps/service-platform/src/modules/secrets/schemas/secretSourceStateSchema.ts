import { z } from "zod";

/** The OpenAPI component `SecretSourceState`: what a source answered to a test of the connection. */
export const secretSourceStateSchema = z.object({
  status: z.enum(["ok", "unavailable", "unauthorized", "incompatible"]),
  /** The version of the contract the source speaks. */
  contractVersion: z.string().optional(),
});
