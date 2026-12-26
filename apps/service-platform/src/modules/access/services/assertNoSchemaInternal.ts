import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { type IResult, err, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPermissionQuestion } from "../interfaces/IPermissionQuestion.ts";
import { invalidRequestError } from "./invalidRequestError.ts";

/** The relations of `role` a caller may ask about; the others hold the role's permissions. */
const ROLE_RELATIONS: readonly string[] = ["tenant", "assignee"] as const;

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
 *
 * @param questions - The permissions asked about, with their resource types.
 * @returns Nothing, or the refusal of the first internal one.
 */
export function assertNoSchemaInternal(
  questions: readonly IPermissionQuestion[],
): IResult<void, IRequestError> {
  const internal = questions.find(({ type, permission }) => {
    const name = spiceDbPermissionNameOf(permission);
    return (
      type === "customer_permission" ||
      type === "customer_resource" ||
      (type === "tenant" && name.startsWith("assigned_")) ||
      (type === "role" && !ROLE_RELATIONS.includes(name))
    );
  });
  if (internal === undefined) return ok(undefined);
  return err(
    invalidRequestError(
      `"${internal.permission}" of "${internal.type}" is internal to the schema; ask for the permission on "tenant" or the resource by its type.`,
    ),
  );
}
