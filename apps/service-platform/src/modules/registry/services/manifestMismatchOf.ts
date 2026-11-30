import type { ProductConfig, ProductManifest } from "../../../shared/products/index.ts";
import { namespaceOf } from "../../../shared/products/index.ts";

/** `definition <name> {` in a SpiceDB schema text, with the definition's body. */
const DEFINITION_PATTERN = /definition\s+([a-z0-9_/]+)\s*\{([^}]*)\}/gu;

/**
 * Why a valid manifest does not fit the configured product and this
 * platform, or `undefined` when it does: its id must be the slug, it must
 * accept the platform's major version, every SpiceDB definition must be
 * named `<namespace>/…` and relate to its tenant (ADR G-0011 §7.2,
 * §7.4.6), every event type must be in the namespace, and every route
 * permission must be `use` or one it declares.
 */
export function manifestMismatchOf(
  product: ProductConfig,
  manifest: ProductManifest,
  platformVersion: string,
): string | undefined {
  const namespace = namespaceOf(product.slug);
  const major = platformVersion.split(".")[0];
  if (manifest.id !== product.slug) return `the manifest is of ${manifest.id}`;
  if (manifest.requiredPlatformVersion !== undefined && manifest.requiredPlatformVersion !== `${major}.x`) {
    return `it needs platform ${manifest.requiredPlatformVersion}`;
  }
  const definitions = [...manifest.schema.matchAll(DEFINITION_PATTERN)];
  if ((manifest.schema.match(/definition\s/gu) ?? []).length !== definitions.length) {
    return "its SpiceDB schema cannot be read";
  }
  const foreign = definitions.find(([, name = ""]) => !name.startsWith(`${namespace}/`));
  if (foreign !== undefined) return `the definition ${foreign[1]} is outside ${namespace}/`;
  const untenanted = definitions.find(([, , body = ""]) => !/relation\s+tenant\s*:\s*tenant\b/u.test(body));
  if (untenanted !== undefined) return `the definition ${untenanted[1]} has no relation tenant`;
  const event = manifest.events.find((type) => !type.startsWith(`${namespace}.`));
  if (event !== undefined) return `the event type ${event} is outside ${namespace}.`;
  const declared = new Set(["use", ...manifest.permissions.map((permission) => permission.name)]);
  const route = manifest.routes.find((candidate) => !declared.has(candidate.permission));
  if (route !== undefined) return `the route ${route.pathPrefix} needs the undeclared ${route.permission}`;
  return undefined;
}
