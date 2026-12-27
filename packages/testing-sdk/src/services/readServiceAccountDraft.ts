import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { readJsonBody } from "./readJsonBody.ts";

/** The `ServiceAccountsCreateDocument` of the platform, as far as the fake platform reads it. */
const createDocumentSchema = z.object({
  data: z.object({
    type: z.literal("service-accounts"),
    attributes: z.object({ name: z.string().min(1).max(120) }),
    relationships: z.object({
      owner: z.object({ data: z.object({ type: z.literal("users"), id: z.string() }) }),
    }),
  }),
});

/**
 * The name and owner of a new service account of an organisation: `400`
 * for another body, `422` for an owner that is no user of the organisation,
 * `409` `name_taken` for a name another of its accounts has.
 *
 * @param input - The request with its `ServiceAccountsCreateDocument`.
 * @param tenantId - The caller's organisation.
 * @returns The name and the owner's id, or the error to answer.
 */
export async function readServiceAccountDraft(
  input: IFakeRequest,
  tenantId: string,
): Promise<IResult<{ readonly name: string; readonly ownerId: string }, IFakeError>> {
  const { state } = input;
  const body = await readJsonBody(input.request);
  if (!body.isOk) return body;
  const parsed = createDocumentSchema.safeParse(body.value);
  if (!parsed.success) {
    return err({
      code: "invalid_request",
      detail: "The body is not a ServiceAccountsCreateDocument.",
      source: { pointer: `/${parsed.error.issues[0]?.path.join("/") ?? ""}` },
    });
  }
  const { attributes, relationships } = parsed.data.data;
  const owner = state.principals.get(relationships.owner.data.id);
  if (owner?.type !== "user" || owner.tenantId !== tenantId) {
    return err({
      code: "validation_failed",
      detail: "The owner must be an active user of the organization.",
      source: { pointer: "/data/relationships/owner" },
    });
  }
  const isNameTaken = [...state.serviceAccounts.values()].some(
    (serviceAccount) => serviceAccount.tenantId === tenantId && serviceAccount.name === attributes.name,
  );
  if (isNameTaken) {
    return err({
      code: "name_taken",
      detail: "Another service account has this name.",
      source: { pointer: "/data/attributes/name" },
    });
  }
  return ok({ name: attributes.name, ownerId: owner.id });
}
