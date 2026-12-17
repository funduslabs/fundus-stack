import { uuidColumn } from "../../database/uuidColumn.ts";
import { jsonb, text, timestamp } from "drizzle-orm/pg-core";
import { platformSchema } from "../../database/tables/platformSchema.ts";
import type { PublicSigningJwk } from "../interfaces/PublicSigningJwk.ts";

/**
 * The keys that sign product JWTs and product credentials, shared by every
 * tenant and replica (ADR G-0012 §4). Like `tenancy_tenant` it has no
 * `tenant_id` and no row-level security: a key belongs to the
 * installation. The newest key is created ahead of its use; when it signs
 * and when an older key leaves the JWKS follows from the creation times.
 */
export const signingKey = platformSchema.table("signing_key", {
  /** Key id, the `kid` of JWTs and the JWKS. */
  id: uuidColumn("id").primaryKey(),
  /** The public key as a JWK, published in the JWKS. */
  publicJwk: jsonb("public_jwk").$type<PublicSigningJwk>().notNull(),
  /** The private key as a JWK, encrypted with the data key of the installation. */
  privateJwk: text("private_jwk").notNull(),
  /** When the key was created; it signs from twice `durations.jwksMaxAge` later (the first key at once). */
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
