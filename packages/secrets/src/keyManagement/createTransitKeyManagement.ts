import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import { authenticatedDataOf } from "../authenticatedDataOf.ts";
import { dataKeyBindingOf } from "./dataKeyBindingOf.ts";
import type { KeyManagement } from "./interfaces/KeyManagement.ts";
import type { TransitKeyManagementConfig } from "./interfaces/TransitKeyManagementConfig.ts";
import { transitRequest } from "./transitRequest.ts";

const encryptedSchema = z.object({ ciphertext: z.string().startsWith("vault:v") });
const decryptedSchema = z.object({ plaintext: z.base64() });
const keySchema = z.object({ latest_version: z.number().int().positive() });

/**
 * Key management with the transit engine of OpenBao or HashiCorp Vault: the
 * master key stays in the server. The token needs `update` on
 * `<mount>/encrypt/<key>` and `<mount>/decrypt/<key>` and `read` on
 * `<mount>/keys/<key>`.
 */
export function createTransitKeyManagement(config: Omit<TransitKeyManagementConfig, "type">): KeyManagement {
  if ((config.token === undefined) === (config.tokenFile === undefined)) {
    throw new FundusError("invalid_config", "Transit key management needs either token or tokenFile.");
  }
  return {
    wrapDataKey: async ({ dataKey, owner }) => {
      const data = await transitRequest(config, "encrypt", {
        plaintext: dataKey.toString("base64"),
        associated_data: associatedDataOf(owner),
      });
      return encryptedSchema.parse(data).ciphertext;
    },
    unwrapDataKey: async ({ wrappedKey, owner }) => {
      const data = await transitRequest(config, "decrypt", {
        ciphertext: wrappedKey,
        associated_data: associatedDataOf(owner),
      });
      return Buffer.from(decryptedSchema.parse(data).plaintext, "base64");
    },
    needsRewrap: async (wrappedKey) => {
      const { latest_version: latest } = keySchema.parse(await transitRequest(config, "keys"));
      return !wrappedKey.startsWith(`vault:v${latest}:`);
    },
  };
}

/** The owner binding as transit takes it: base64. */
function associatedDataOf(owner: string): string {
  return authenticatedDataOf("transit", dataKeyBindingOf(owner)).toString("base64");
}
