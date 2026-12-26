import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { assertClientOf } from "./assertClientOf.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { IClientAuthentication } from "../interfaces/IClientAuthentication.ts";
import type { IClientAuthenticationOfArgs } from "../interfaces/IClientAuthenticationOfArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * How to authenticate the client at the token or revocation endpoint,
 * only at the issuer the client is registered at. A secret reference is
 * resolved for the tenant; a registered secret is decrypted with its
 * binding to tenant, issuer and client.
 *
 * @param context - The client's configuration with the key ring and the secret resolver.
 * @param input - The target, the client and the tenant it acts for.
 * @returns The authentication method and credentials to send, or the error of resolving or decrypting the secret.
 */
export async function clientAuthenticationOf(
  context: IOAuthContext,
  input: IClientAuthenticationOfArgs,
): Promise<IResult<IClientAuthentication, IError>> {
  const { client } = input;
  const checked = assertClientOf(input.target, client);
  if (!checked.isOk) return checked;
  const method = input.method ?? client.tokenEndpointAuthMethod;
  if (method === "none") return ok({ headers: {}, parameters: { client_id: client.clientId } });
  const secret = await clientSecretOf(context, input);
  if (!secret.isOk) return secret;
  if (method === "client_secret_post") {
    return ok({ headers: {}, parameters: { client_id: client.clientId, client_secret: secret.value } });
  }
  const basic = Buffer.from(`${formEncode(client.clientId)}:${formEncode(secret.value)}`).toString("base64");
  return ok({ headers: { Authorization: `Basic ${basic}` }, parameters: {} });
}

/** The client's plain secret. */
async function clientSecretOf(
  context: IOAuthContext,
  input: IClientAuthenticationOfArgs,
): Promise<IResult<string, IError>> {
  const secret = input.client.clientSecret;
  if (secret === undefined) {
    return err({
      code: "invalid_config",
      detail: `The OAuth client "${input.client.clientId}" needs a client secret.`,
    });
  }
  if ("ciphertext" in secret) {
    return decryptWithKeyRings(context, {
      ciphertext: secret.ciphertext,
      associatedData: clientSecretAssociatedDataOf(
        input.tenantId,
        input.client.issuer,
        input.client.clientId,
      ),
    });
  }
  if (context.secretResolver === undefined) {
    return err({ code: "invalid_config", detail: "A client secret reference needs a secretResolver." });
  }
  const resolved = await context.secretResolver.resolve(secret.reference, {
    tenantId: input.tenantId,
    ...(input.signal === undefined ? {} : { signal: input.signal }),
  });
  return resolved.isOk ? ok(resolved.value.value) : resolved;
}

/** `application/x-www-form-urlencoded` encoding, as HTTP Basic of OAuth needs (RFC 6749 §2.3.1). */
function formEncode(value: string): string {
  return new URLSearchParams({ v: value }).toString().slice(2);
}
