import { readFile } from "node:fs/promises";
import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import type { VaultConfig } from "./interfaces/VaultConfig.ts";
import type { VaultToken } from "./interfaces/VaultToken.ts";
import { sendVaultRequest } from "./sendVaultRequest.ts";

/** Share of a token's lifetime after which the provider logs in again. */
const RENEW_AT_SHARE = 0.8;

/** The part of a login response the provider reads. */
const loginResponseSchema = z.object({
  auth: z.object({ client_token: z.string().min(1), lease_duration: z.number().nonnegative() }),
});

/**
 * Logs in with the configured AppRole or Kubernetes auth and returns the
 * token with when to log in again. `token` auth needs no login. A refused
 * login is `secret_provider_auth_failed`; the credentials appear in no
 * message.
 *
 * @param config - The Vault address, namespace, timeout and the auth method with its credentials.
 * @returns The client token, with when to log in again and when it expires, unless it never does.
 */
export async function logInToVault(config: VaultConfig): Promise<VaultToken> {
  const { auth } = config;
  if (auth.method === "token") return { token: auth.token };
  const body =
    auth.method === "approle"
      ? { role_id: auth.roleId, secret_id: auth.secretId }
      : { role: auth.role, jwt: await readServiceAccountToken(auth.jwtFile) };
  const startedAt = Date.now();
  const response = await sendVaultRequest({ config, method: "POST", path: `auth/${auth.mount}/login`, body });
  if (response.status >= 500) {
    throw new FundusError("secret_provider_unavailable", "Vault could not answer the login.", {
      status: 503,
      details: { method: auth.method, vaultStatus: response.status },
    });
  }
  const parsed = response.status === 200 ? loginResponseSchema.safeParse(response.body) : undefined;
  if (parsed?.success !== true) {
    throw new FundusError("secret_provider_auth_failed", `Vault refused the ${auth.method} login.`, {
      status: 502,
      details: { method: auth.method, mount: auth.mount, vaultStatus: response.status },
    });
  }
  const { client_token: token, lease_duration: seconds } = parsed.data.auth;
  if (seconds === 0) return { token };
  return {
    token,
    renewAt: startedAt + seconds * 1000 * RENEW_AT_SHARE,
    expiresAt: startedAt + seconds * 1000,
  };
}

/** The pod's service account token, read anew at every login because Kubernetes rotates it. */
async function readServiceAccountToken(file: string): Promise<string> {
  try {
    return (await readFile(file, "utf8")).trim();
  } catch (error) {
    throw new FundusError(
      "secret_provider_auth_failed",
      "The Kubernetes service account token is unreadable.",
      {
        status: 502,
        details: { method: "kubernetes", jwtFile: file },
        cause: error,
      },
    );
  }
}
