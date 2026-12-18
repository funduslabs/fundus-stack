import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { OtpauthUriInput } from "../interfaces/OtpauthUriInput.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The `otpauth://totp/…` URI of an authenticator app being enrolled, with
 * the issuer `platform.mfa.issuer`; shown once in `meta.secret`.
 */
export function toOtpauthUri(context: RequestContext, input: OtpauthUriInput): string {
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
