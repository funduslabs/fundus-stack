import { FundusError } from "@fundusstack/core";
import { decryptSecret } from "../decryptSecret.ts";
import { assertClientOf } from "./assertClientOf.ts";
import { clientSecretAssociatedDataOf } from "./clientSecretAssociatedDataOf.ts";
import type { ClientAuthentication } from "./interfaces/ClientAuthentication.ts";
import type { ClientAuthenticationInput } from "./interfaces/ClientAuthenticationInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";

/**
 * How to authenticate the client at the token or revocation endpoint,
 * only at the issuer the client is registered at. A secret reference is
 * resolved for the tenant; a registered secret is decrypted with its
 * binding to tenant, issuer and client.
 */
export async function clientAuthenticationOf(
  context: OAuthContext,
  input: ClientAuthenticationInput,
): Promise<ClientAuthentication> {
  const { client } = input;
  assertClientOf(input.target, client);
  const method = input.method ?? client.tokenEndpointAuthMethod;
  if (method === "none") return { headers: {}, parameters: { client_id: client.clientId } };
  const secret = await clientSecretOf(context, input);
  if (method === "client_secret_post") {
    return { headers: {}, parameters: { client_id: client.clientId, client_secret: secret } };
  }
  const basic = Buffer.from(`${formEncode(client.clientId)}:${formEncode(secret)}`).toString("base64");
  return { headers: { Authorization: `Basic ${basic}` }, parameters: {} };
}

/** The client's plain secret. */
async function clientSecretOf(context: OAuthContext, input: ClientAuthenticationInput): Promise<string> {
  const secret = input.client.clientSecret;
  if (secret === undefined) {
    throw new FundusError(
      "invalid_config",
      `The OAuth client "${input.client.clientId}" needs a client secret.`,
    );
  }
  if ("ciphertext" in secret) {
    return decryptSecret({
      keyRing: context.keyRing,
      ciphertext: secret.ciphertext,
      associatedData: clientSecretAssociatedDataOf(
        input.tenantId,
        input.client.issuer,
        input.client.clientId,
      ),
    });
  }
  if (context.secretResolver === undefined) {
    throw new FundusError("invalid_config", "A client secret reference needs a secretResolver.");
  }
  const resolved = await context.secretResolver.resolve(secret.reference, {
    tenantId: input.tenantId,
    ...(input.signal === undefined ? {} : { signal: input.signal }),
  });
  return resolved.value;
}

/** `application/x-www-form-urlencoded` encoding, as HTTP Basic of OAuth needs (RFC 6749 §2.3.1). */
function formEncode(value: string): string {
  return new URLSearchParams({ v: value }).toString().slice(2);
}
