import { readFileSync } from "node:fs";
import { attemptSync, err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createKeyRing } from "../../secrets/services/createKeyRing.ts";
import { decryptSecret } from "../../secrets/services/decryptSecret.ts";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import { needsReEncryption } from "../../secrets/services/needsReEncryption.ts";
import { dataKeyBindingOf } from "./dataKeyBindingOf.ts";
import type { IFileKeyManagementConfig } from "../interfaces/IFileKeyManagementConfig.ts";
import type { IKeyManagement } from "../interfaces/IKeyManagement.ts";

/**
 * Key management with master keys in files, which also covers a mounted
 * Kubernetes secret. Reads the files once, now; fails with `invalid_config`
 * for a missing file or a bad key.
 *
 * @param config - The active master key id and the path of the file of every master key.
 * @returns The key management, or `invalid_config` for an unreadable file or a bad key.
 */
export function createFileKeyManagement(
  config: Omit<IFileKeyManagementConfig, "type">,
): IResult<IKeyManagement, IError<"invalid_config">> {
  const keys: [string, string][] = [];
  for (const [keyId, path] of Object.entries(config.keys)) {
    const key = readKeyFile(path);
    if (!key.isOk) return key;
    keys.push([keyId, key.value]);
  }
  const created = createKeyRing({ active: config.active, keys: Object.fromEntries(keys) });
  if (!created.isOk) return created;
  const keyRing = created.value;
  return ok({
    wrapDataKey: async ({ dataKey, owner }) =>
      encryptSecret({
        keyRing,
        plaintext: dataKey.toString("base64"),
        associatedData: dataKeyBindingOf(owner),
      }),
    unwrapDataKey: async ({ wrappedKey, owner }) => {
      const dataKey = decryptSecret({
        keyRing,
        ciphertext: wrappedKey,
        associatedData: dataKeyBindingOf(owner),
      });
      return dataKey.isOk ? ok(Buffer.from(dataKey.value, "base64")) : dataKey;
    },
    needsRewrap: async (wrappedKey) => needsReEncryption({ keyRing, ciphertext: wrappedKey }),
  });
}

/** The content of a key file without its trailing newline. */
function readKeyFile(path: string): IResult<string, IError<"invalid_config">> {
  const text = attemptSync(() => readFileSync(path, "utf8").trim());
  if (text.isOk) return text;
  return err({
    code: "invalid_config",
    detail: `The master key file ${path} cannot be read.`,
    cause: text.error,
  });
}
