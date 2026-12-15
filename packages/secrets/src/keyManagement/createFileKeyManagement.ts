import { readFileSync } from "node:fs";
import { FundusError } from "@fundusstack/core";
import { createKeyRing } from "../createKeyRing.ts";
import { decryptSecret } from "../decryptSecret.ts";
import { encryptSecret } from "../encryptSecret.ts";
import { needsReEncryption } from "../needsReEncryption.ts";
import { dataKeyBindingOf } from "./dataKeyBindingOf.ts";
import type { FileKeyManagementConfig } from "./interfaces/FileKeyManagementConfig.ts";
import type { KeyManagement } from "./interfaces/KeyManagement.ts";

/**
 * Key management with master keys in files, which also covers a mounted
 * Kubernetes secret. Reads the files once, now; fails with `invalid_config`
 * for a missing file or a bad key.
 */
export function createFileKeyManagement(config: Omit<FileKeyManagementConfig, "type">): KeyManagement {
  const keys = Object.entries(config.keys).map(([keyId, path]) => [keyId, readKeyFile(path)]);
  const keyRing = createKeyRing({ active: config.active, keys: Object.fromEntries(keys) });
  return {
    wrapDataKey: async ({ dataKey, owner }) =>
      encryptSecret({
        keyRing,
        plaintext: dataKey.toString("base64"),
        associatedData: dataKeyBindingOf(owner),
      }),
    unwrapDataKey: async ({ wrappedKey, owner }) => {
      const associatedData = dataKeyBindingOf(owner);
      return Buffer.from(decryptSecret({ keyRing, ciphertext: wrappedKey, associatedData }), "base64");
    },
    needsRewrap: async (wrappedKey) => needsReEncryption({ keyRing, ciphertext: wrappedKey }),
  };
}

/** The content of a key file without its trailing newline. */
function readKeyFile(path: string): string {
  try {
    return readFileSync(path, "utf8").trim();
  } catch (error) {
    throw new FundusError("invalid_config", `The master key file ${path} cannot be read.`, { cause: error });
  }
}
