import { createResourceResult, type OperationResult } from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateServiceAccountCredentialRequest } from "../interfaces/CreateServiceAccountCredentialRequest.ts";
import { toCredentialResource } from "../mappers/toCredentialResource.ts";
import { createServiceAccountCredential } from "../services/createServiceAccountCredential.ts";

/**
 * `POST /organization/service-accounts/{id}/credentials`: creates a client
 * secret or registers a public key for a service account; the secret is in
 * `meta.secret` this once.
 */
export async function createServiceAccountCredentialHandler(
  context: RequestContext,
  input: CreateServiceAccountCredentialRequest,
): Promise<OperationResult> {
  const { attributes } = input.body.data;
  const created = await createServiceAccountCredential(context, {
    serviceAccountId: input.path.id,
    kind: attributes.kind,
    name: attributes.name,
    publicKey: attributes.publicKey,
  });
  return createResourceResult({
    status: 201,
    resource: toCredentialResource(context, created.credential),
    meta: created.secret === undefined ? {} : { secret: created.secret },
  });
}
