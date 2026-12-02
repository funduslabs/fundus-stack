import { namespaceOf } from "./namespaceOf.ts";

/**
 * The Module Federation name of a product's remote `module-<slug>` (ADR
 * G-0016 §1): `fundus_<namespace>`, e.g. `fundus_mcp_gateway`.
 */
export function remoteNameOf(slug: string): string {
  return `fundus_${namespaceOf(slug)}`;
}
