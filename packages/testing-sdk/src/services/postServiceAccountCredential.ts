import { randomBytes } from "node:crypto";
import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { IFakeCredential } from "../interfaces/IFakeCredential.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { findServiceAccount } from "./findServiceAccount.ts";
import { readJsonBody } from "./readJsonBody.ts";
import { sendJson } from "./sendJson.ts";

/** How many credentials of an account may be open at a time, as on the platform. */
const MAX_OPEN_CREDENTIALS = 2;

/** The `ServiceAccountCredentialsCreateDocument` of the platform, for a secret only. */
const createDocumentSchema = z.object({
  data: z.object({
    type: z.literal("service-account-credentials"),
    attributes: z.object({ kind: z.literal("secret"), name: z.string().min(1).max(120) }),
  }),
});

/**
 * `POST /api/platform/v1/organization/service-accounts/{serviceAccountId}/service-account-credentials`:
 * creates a client secret of a service account, returned once in
 * `meta.credential`. Needs `platform.manage_service_accounts` (`403`); at most two
 * are open at a time (`409` `credential_limit_reached`), their names are
 * unique (`409` `name_taken`), and an unknown account is `404`. Only `secret`
 * credentials are offered here. Answers `201`.
 *
 * @param input - The request with its `ServiceAccountCredentialsCreateDocument`.
 * @param serviceAccountId - The id of the service account from the path.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function postServiceAccountCredential(
  input: IFakeRequest,
  serviceAccountId: string,
): Promise<IResult<void, IFakeError>> {
  const caller = await authorizeCaller(input, "platform_manage_service_accounts");
  if (!caller.isOk) return caller;
  const serviceAccount = findServiceAccount(input.state, { caller: caller.value, id: serviceAccountId });
  if (!serviceAccount.isOk) return serviceAccount;
  const name = await readCredentialName(input);
  if (!name.isOk) return name;
  const { credentials } = serviceAccount.value;
  if (credentials.size >= MAX_OPEN_CREDENTIALS) {
    return err({ code: "credential_limit_reached", detail: "Revoke a credential first." });
  }
  if ([...credentials.values()].some((credential) => credential.name === name.value)) {
    return err({
      code: "name_taken",
      detail: "Another credential has this name.",
      source: { pointer: "/data/attributes/name" },
    });
  }
  const credential: IFakeCredential = {
    id: createUuidV7(),
    name: name.value,
    secret: `fps_${randomBytes(32).toString("base64url")}`,
    createdAt: new Date().toISOString(),
  };
  credentials.set(credential.id, credential);
  sendJson(input.response, { status: 201, body: credentialDocumentOf(credential) });
  return ok(undefined);
}

/** The name of a new secret from the request's `ServiceAccountCredentialsCreateDocument`; `400` for another body. */
async function readCredentialName(input: IFakeRequest): Promise<IResult<string, IFakeError>> {
  const body = await readJsonBody(input.request);
  if (!body.isOk) return body;
  const parsed = createDocumentSchema.safeParse(body.value);
  if (parsed.success) return ok(parsed.data.data.attributes.name);
  return err({
    code: "invalid_request",
    detail: "The body is not a ServiceAccountCredentialsCreateDocument of a secret.",
    source: { pointer: `/${parsed.error.issues[0]?.path.join("/") ?? ""}` },
  });
}

/** The answer to the creation of a secret: the credential, and the secret in `meta.credential`, shown only here. */
function credentialDocumentOf(credential: IFakeCredential): Record<string, unknown> {
  return {
    data: {
      type: "service-account-credentials",
      id: credential.id,
      attributes: {
        kind: "secret",
        name: credential.name,
        publicKey: null,
        lastUsedAt: null,
        createdAt: credential.createdAt,
      },
    },
    meta: { credential: credential.secret },
  };
}
