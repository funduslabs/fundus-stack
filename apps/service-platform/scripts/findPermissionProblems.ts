/** `<name>` of a permission: snake_case (policy 08 § 8.5 (3)). */
const NAME = "[a-z][a-z0-9_]*";

/**
 * The forms `x-fundus-permission` may take (policy 08 § 8.5 (3)): `public`,
 * `self`, `operator`, `demos`, `<slug>.<name>` of a product or `<definition>#<name>`
 * of SpiceDB. Nothing else, so no free text and no list of alternatives.
 */
const VALID_FORM = new RegExp(
  `^(?:public|self|operator|demos|[a-z][a-z0-9-]*\\.${NAME}|[a-z][a-z0-9_]*(?:/[a-z][a-z0-9_]*)*#${NAME})$`,
);

/** The part of an operation that names who may call it. */
export interface PermissionOfOperation {
  /** The permission the operation needs. */
  "x-fundus-permission"?: unknown;
}

/** The problems with `x-fundus-permission` of one operation: none, or a value of another form. */
export function findPermissionProblems(operation: PermissionOfOperation): string[] {
  const permission = operation["x-fundus-permission"];
  if (permission === undefined) return ["has no x-fundus-permission."];
  if (typeof permission !== "string" || !VALID_FORM.test(permission)) {
    return [
      `has the x-fundus-permission ${JSON.stringify(permission)}, which is none of public, self, operator, demos, <slug>.<name> or <definition>#<name>.`,
    ];
  }
  return [];
}
