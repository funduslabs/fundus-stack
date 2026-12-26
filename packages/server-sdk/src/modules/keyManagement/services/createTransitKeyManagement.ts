import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import { authenticatedDataOf } from "../../secrets/services/authenticatedDataOf.ts";
import { dataKeyBindingOf } from "./dataKeyBindingOf.ts";
import type { IKeyManagement } from "../interfaces/IKeyManagement.ts";
import type { IKeyManagementError } from "../interfaces/IKeyManagementError.ts";
import type { ITransitKeyManagementConfig } from "../interfaces/ITransitKeyManagementConfig.ts";
import { transitRequest } from "./transitRequest.ts";

const encryptedSchema = z.object({ ciphertext: z.string().startsWith("vault:v") });
const decryptedSchema = z.object({ plaintext: z.base64() });
const keySchema = z.object({ latest_version: z.number().int().positive() });

/**
 * Key management with the transit engine of OpenBao or HashiCorp Vault: the
 * master key stays in the server. The token needs `update` on
 * `<mount>/encrypt/<key>` and `<mount>/decrypt/<key>` and `read` on
 * `<mount>/keys/<key>`.
 *
 * @param config - The server address, mount, key name and the token or the file that holds it.
 * @returns The key management, or `invalid_config` unless exactly one of `token` and `tokenFile` is set.
 */
export function createTransitKeyManagement(
  config: Omit<ITransitKeyManagementConfig, "type">,
): IResult<IKeyManagement, IError<"invalid_config">> {
  if ((config.token === undefined) === (config.tokenFile === undefined)) {
    return err({ code: "invalid_config", detail: "Transit key management needs either token or tokenFile." });
  }
  return ok({
    wrapDataKey: async ({ dataKey, owner }) => {
      const aad = associatedDataOf(owner);
      if (!aad.isOk) return aad;
      const data = await transitRequest(config, "encrypt", {
        plaintext: dataKey.toString("base64"),
        associated_data: aad.value,
      });
      if (!data.isOk) return data;
      const parsed = encryptedSchema.safeParse(data.value);
      return parsed.success ? ok(parsed.data.ciphertext) : malformed("encrypt", parsed.error);
    },
    unwrapDataKey: async ({ wrappedKey, owner }) => unwrapDataKey(config, wrappedKey, owner),
    needsRewrap: async (wrappedKey) => needsRewrap(config, wrappedKey),
  });
}

/** Decrypts a wrapped data key with transit. */
async function unwrapDataKey(
  config: Omit<ITransitKeyManagementConfig, "type">,
  wrappedKey: string,
  owner: string,
): Promise<IResult<Buffer, IKeyManagementError>> {
  const aad = associatedDataOf(owner);
  if (!aad.isOk) return aad;
  const data = await transitRequest(config, "decrypt", {
    ciphertext: wrappedKey,
    associated_data: aad.value,
  });
  if (!data.isOk) return data;
  const parsed = decryptedSchema.safeParse(data.value);
  return parsed.success
    ? ok(Buffer.from(parsed.data.plaintext, "base64"))
    : malformed("decrypt", parsed.error);
}

/** Whether a wrapped data key uses an older version of the transit key. */
async function needsRewrap(
  config: Omit<ITransitKeyManagementConfig, "type">,
  wrappedKey: string,
): Promise<IResult<boolean, IKeyManagementError>> {
  const data = await transitRequest(config, "keys");
  if (!data.isOk) return data;
  const parsed = keySchema.safeParse(data.value);
  return parsed.success
    ? ok(!wrappedKey.startsWith(`vault:v${parsed.data.latest_version}:`))
    : malformed("keys", parsed.error);
}

/** The `503` of an answer of transit that is not the documented one. */
function malformed(operation: string, cause: unknown): IResult<never, IKeyManagementError> {
  return err({
    code: "key_management_unavailable",
    detail: `Transit ${operation} answered an unexpected body.`,
    cause,
  });
}

/** The owner binding as transit takes it: base64. */
function associatedDataOf(owner: string): IResult<string, IError<"internal">> {
  const aad = authenticatedDataOf("transit", dataKeyBindingOf(owner));
  return aad.isOk ? ok(aad.value.toString("base64")) : aad;
}
