import type { IToOtpauthUriArgs } from "../interfaces/IToOtpauthUriArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The `otpauth://totp/…` URI of an authenticator app being enrolled, with
 * the issuer `platform.mfa.issuer`; shown once in `meta.credential`.
 *
 * @param input - The address shown in the label and the base32 secret of the app.
 * @returns The `otpauth` URI.
 */
export function toOtpauthUri(input: IToOtpauthUriArgs): string {
  const issuer = usePlatformConfig().mfa.issuer;
  const label = encodeURIComponent(`${issuer}:${input.email}`);
  const parameters = new URLSearchParams({
    secret: input.secret,
    issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  });
  return `otpauth://totp/${label}?${parameters.toString()}`;
}
