import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISecretEditor } from "../interfaces/ISecretEditor.ts";

/**
 * Who a request changes a secret as: the user, also one a service acts for,
 * or the service account.
 *
 * @param context - The context of the request.
 * @returns The columns of the secret's row.
 */
export function secretEditorOf(context: IRequestContext): ISecretEditor {
  const { principal } = context;
  if (principal?.type !== "user" && principal?.type !== "service_account") {
    return { updatedByType: null, updatedById: null };
  }
  return { updatedByType: principal.type, updatedById: principal.id };
}
