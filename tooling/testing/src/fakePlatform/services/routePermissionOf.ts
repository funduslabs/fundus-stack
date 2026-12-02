import type { RouteCallInput } from "../interfaces/RouteCallInput.ts";
import { namespaceOf } from "../mappers/namespaceOf.ts";

/**
 * The permission the first matching route rule of the manifest demands
 * for a call (ADR G-0011 §6.6.4), as `<namespace>.<name>`, or `undefined`
 * when no rule matches. A rule matches its path prefix and everything
 * below it, for its methods or all.
 */
export function routePermissionOf(input: RouteCallInput): string | undefined {
  const rule = input.manifest.routes.find(
    (candidate) =>
      (input.path === candidate.pathPrefix ||
        input.path.startsWith(`${candidate.pathPrefix.replace(/\/+$/u, "")}/`)) &&
      (candidate.methods === undefined || candidate.methods.includes(input.method)),
  );
  return rule === undefined ? undefined : `${namespaceOf(input.manifest.id)}.${rule.permission}`;
}
