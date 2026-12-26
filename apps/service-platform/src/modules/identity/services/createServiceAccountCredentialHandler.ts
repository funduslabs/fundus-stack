import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateServiceAccountCredentialRequest } from "../interfaces/ICreateServiceAccountCredentialRequest.ts";
import { toCredentialResource } from "./toCredentialResource.ts";
import { createServiceAccountCredential } from "./createServiceAccountCredential.ts";

/**
 * `POST /organization/service-accounts/{serviceAccountId}/service-account-credentials`: creates a client
 * secret or registers a public key for a service account; the secret is in
 * `meta.credential` this once.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the credential was not created.
 */
export async function createServiceAccountCredentialHandler(
  context: IRequestContext,
  input: ICreateServiceAccountCredentialRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { attributes } = input.body.data;
  const created = await createServiceAccountCredential(context, {
    serviceAccountId: input.path.serviceAccountId,
    kind: attributes.kind,
    name: attributes.name,
    publicKey: attributes.publicKey,
  });
  if (!created.isOk) return created;
  const { credential, secret } = created.value;
  return ok(
    createResourceResult({
      status: 201,
      resource: toCredentialResource(context, credential),
      meta: secret === undefined ? {} : { credential: secret },
    }),
  );
}
