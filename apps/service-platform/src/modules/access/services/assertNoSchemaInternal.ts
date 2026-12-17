import { spiceDbPermissionNameOf } from "@fundusstack/authz";
import type { PermissionQuestion } from "../interfaces/PermissionQuestion.ts";
import { invalidRequestError } from "./invalidRequestError.ts";

/** The relations of `role` a caller may ask about; the others hold the role's permissions. */
const ROLE_RELATIONS = new Set(["tenant", "assignee"]);

/**
 * Refuses, for every caller, a question about a relation that only builds
 * the permissions of the schema (`400` `invalid_request`): a permission
 * given directly (`tenant` `assigned_<permission>`), the permissions a
 * role contains and grants (`role` `<permission>` and
 * `grants_<permission>`) and the objects of the permissions and resources
 * of customer services (`customer_permission`, `customer_resource`). They
 * hold whether or not the product is enabled for the tenant; the permission
 * itself is asked on `tenant`, a resource of a customer service by its own
 * type (`x-invoices/invoice`).
 */
export function assertNoSchemaInternal(questions: readonly PermissionQuestion[]): void {
  for (const { type, permission } of questions) {
    const name = spiceDbPermissionNameOf(permission);
    if (
      type === "customer_permission" ||
      type === "customer_resource" ||
      (type === "tenant" && name.startsWith("assigned_")) ||
      (type === "role" && !ROLE_RELATIONS.has(name))
    ) {
      throw invalidRequestError(
        `"${permission}" of "${type}" is internal to the schema; ask for the permission on "tenant" or the resource by its type.`,
      );
    }
  }
}
