import { schemaFragmentProblemOf } from "@funduslabs/authz";
import type { ProductConfig, ProductManifest } from "../../../shared/products/index.ts";
import { namespaceOf } from "../../../shared/products/index.ts";

/**
 * Why a valid manifest does not fit the configured product and this
 * platform, or `undefined` when it does: its id must be the slug, it must
 * accept the platform's major version, its SpiceDB fragment must follow
 * ADR G-0011 §7.2 and §7.4.6 (`schemaFragmentProblemOf`), every event
 * type must be in the namespace, and every route permission must be `use`
 * or one it declares.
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
  const schemaProblem = schemaFragmentProblemOf({ namespace, fragment: manifest.schema });
  if (schemaProblem !== undefined) return schemaProblem;
  const event = manifest.events.find((type) => !type.startsWith(`${namespace}.`));
  if (event !== undefined) return `the event type ${event} is outside ${namespace}.`;
  const declared = new Set(["use", ...manifest.permissions.map((permission) => permission.name)]);
  const route = manifest.routes.find((candidate) => !declared.has(candidate.permission));
  if (route !== undefined) return `the route ${route.pathPrefix} needs the undeclared ${route.permission}`;
  return undefined;
}
