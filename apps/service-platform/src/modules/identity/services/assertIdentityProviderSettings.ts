import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { tenantUrlHostProblemOf } from "../../../services/tenantUrlHostProblemOf.ts";
import type { IIdentityProviderSettings } from "../interfaces/IIdentityProviderSettings.ts";

/**
 * Fails with `422` `validation_failed` and the pointer of the first member an
 * identity provider cannot use: an issuer that is not `https` (or `http`
 * when `platform.oauth.identityProviders.isHttpAllowed` is on), has a user
 * name, password, query or fragment (OpenID Connect Discovery), or whose
 * host is a forbidden IP address (`tenantUrlHostProblemOf`, as for webhook
 * endpoints), and scopes without `openid`.
 *
 * @param input - The issuer and the scopes, as far as they are given.
 * @returns Nothing, or the `422`.
 */
export function assertIdentityProviderSettings(
  input: IIdentityProviderSettings,
): IResult<void, IRequestError> {
  if (input.issuer !== undefined) {
    const issuer = checkIssuer(new URL(input.issuer));
    if (!issuer.isOk) return issuer;
  }
  if (input.scopes !== undefined && !input.scopes.includes("openid")) {
    return invalid("/data/attributes/scopes", "The scopes must contain openid.");
  }
  return ok(undefined);
}

/** Checks the scheme, the parts and an IP literal host of an issuer. */
function checkIssuer(url: URL): IResult<void, IRequestError> {
  const { isHttpAllowed } = usePlatformConfig().oauth.identityProviders;
  if (url.protocol !== "https:" && !(isHttpAllowed && url.protocol === "http:")) {
    return invalid(
      "/data/attributes/issuer",
      isHttpAllowed ? "The issuer must be http or https." : "The issuer must be https.",
    );
  }
  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    return invalid("/data/attributes/issuer", "The issuer has no user name, password, query or fragment.");
  }
  const problem = tenantUrlHostProblemOf(url);
  return problem === undefined ? ok(undefined) : invalid("/data/attributes/issuer", problem);
}

/** The `422` of one member. */
function invalid(pointer: string, detail: string): IResult<never, IRequestError> {
  return err({ code: "validation_failed", detail, source: { pointer } });
}
