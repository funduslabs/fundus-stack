import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import type { ExpectedSecret } from "./interfaces/ExpectedSecret.ts";
import type { KeyVaultSecret } from "./interfaces/KeyVaultSecret.ts";

/** The path of the secret id Key Vault returns: `/secrets/<name>/<version>`. */
const SECRET_ID_PATH_PATTERN = /^\/secrets\/([A-Za-z0-9-]{1,127})\/([0-9A-Fa-f]{32})$/;

/** The part of a secret read the provider uses. */
const secretResponseSchema = z.object({
  value: z.string(),
  id: z.string(),
  attributes: z.object({
    enabled: z.boolean(),
    nbf: z.number().optional(),
    exp: z.number().optional(),
  }),
  managed: z.boolean().optional(),
  kid: z.string().optional(),
});

/** The validity attributes of a secret. */
type SecretAttributes = z.infer<typeof secretResponseSchema>["attributes"];

/**
 * The secret in a Key Vault read. The body must be a secret of the
 * expected vault, name and version; a certificate's secret, or a disabled,
 * expired or not yet valid one, is refused.
 *
 * @param body - The parsed JSON body of the Key Vault answer.
 * @param expected - The vault, secret name, version and subject the answer must match.
 * @returns The secret's value, version and expiry; `secret_provider_rejected` or `secret_inactive` is thrown when the body does not qualify.
 */
export function keyVaultSecretOf(body: unknown, expected: ExpectedSecret): KeyVaultSecret {
  const { subject } = expected;
  const parsed = secretResponseSchema.safeParse(body);
  const version = parsed.success ? versionOf(parsed.data.id, expected) : undefined;
  if (!parsed.success || version === undefined) {
    throw new FundusError("secret_provider_rejected", `Key Vault answered "${subject}" unexpectedly.`, {
      status: 502,
      details: { subject },
    });
  }
  const { value, attributes, managed, kid } = parsed.data;
  if (managed === true || kid !== undefined) {
    throw new FundusError(
      "secret_forbidden",
      `"${subject}" belongs to a Key Vault certificate; only secrets are read.`,
      {
        status: 403,
        details: { subject },
      },
    );
  }
  return { value, version, expiresAt: activeUntil(attributes, subject) };
}

/**
 * The version in a secret id, when it is an id of the expected secret;
 * `undefined` for anything else, such as a secret of another vault.
 */
function versionOf(id: string, { reference, vaultHost }: ExpectedSecret): string | undefined {
  const [, name, version] = SECRET_ID_PATH_PATTERN.exec(secretPathOf(id, vaultHost) ?? "") ?? [];
  if (name === undefined || version === undefined) return undefined;
  if (name.toLowerCase() !== reference.secret.toLowerCase()) return undefined;
  if (reference.version !== undefined && version.toLowerCase() !== reference.version) return undefined;
  return version.toLowerCase();
}

/** The path of a secret id of the vault (`https://<vault>.<suffix>/secrets/<name>/<version>`). */
function secretPathOf(id: string, vaultHost: string): string | undefined {
  const url = URL.canParse(id) ? new URL(id) : undefined;
  if (url?.protocol !== "https:" || url.host !== vaultHost.toLowerCase() || url.search !== "")
    return undefined;
  return url.pathname;
}

/** When an active secret expires (epoch milliseconds); a disabled, expired or not yet valid one throws. */
function activeUntil(attributes: SecretAttributes, subject: string): number | undefined {
  const now = Date.now();
  const expiresAt = attributes.exp === undefined ? undefined : attributes.exp * 1000;
  if (
    !attributes.enabled ||
    (attributes.nbf !== undefined && attributes.nbf * 1000 > now) ||
    (expiresAt !== undefined && expiresAt <= now)
  ) {
    throw new FundusError("secret_inactive", `"${subject}" is disabled, expired or not yet valid.`, {
      status: 409,
      details: { subject },
    });
  }
  return expiresAt;
}
