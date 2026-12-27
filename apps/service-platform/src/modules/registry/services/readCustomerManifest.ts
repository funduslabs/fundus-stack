import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { createWayOutFetch } from "@fundusstack/server-sdk/http";
import { signWayOutJwt } from "../../../services/signWayOutJwt.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import type { IClaimedManifest } from "../interfaces/IClaimedManifest.ts";
import type { IManifestReading } from "../interfaces/IManifestReading.ts";
import { customerManifestMismatchOf } from "./customerManifestMismatchOf.ts";
import { readManifestFrom } from "./readManifestFrom.ts";
import { serviceBuild } from "../../../services/serviceBuild.ts";
import { useInternalFetch } from "../../../clients/useInternalFetch.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Reads the manifest of a customer service at
 * `<url>/.well-known/fundus-manifest` through the way out of the gateway
 * (policy § 9.5 (6)), which presents the tenant's client certificate and
 * trusts the authority the service is registered with: `GET` without
 * credentials for the service, within `durations.manifestTimeout`,
 * following no redirect. The reading is `unreachable`, `incompatible`
 * (`readManifestFrom`, or it does not fit the service:
 * `customerManifestMismatchOf`) or `available` with the manifest. Never throws.
 *
 * @param claimed - The customer service, as claimed.
 * @returns The reading of its manifest.
 */
export async function readCustomerManifest(claimed: IClaimedManifest): Promise<IManifestReading> {
  const reading = await readManifestFrom(() => request(claimed));
  if (reading.manifest === undefined) return reading;
  const mismatch = customerManifestMismatchOf(claimed.slug, reading.manifest, serviceBuild().version);
  return mismatch === undefined ? reading : { status: "incompatible", reason: mismatch };
}

/** The answer of the manifest through the way out, or why there is none. */
async function request(claimed: IClaimedManifest): Promise<IResult<Response, Error>> {
  const tenant = await findTenantById({ tenantId: claimed.tenantId });
  if (tenant === undefined) return err(new Error("the tenant does not exist"));
  const jwt = await signWayOutJwt(tenant);
  if (!jwt.isOk) return err(new Error(jwt.error.detail, { cause: jwt.error }));
  const send = createWayOutFetch({
    wayOutUrl: usePlatformConfig().wayOut.url,
    token: async () => jwt.value.token,
    fetch: useInternalFetch().fetch,
  });
  const answer = await send(`${claimed.url.replace(/\/+$/u, "")}/.well-known/fundus-manifest`, {
    headers: { accept: "application/json" },
    customerService: claimed.slug,
    signal: AbortSignal.timeout(usePlatformConfig().durations.manifestTimeout),
  });
  return answer.isOk ? ok(answer.value) : err(new Error(answer.error.detail, { cause: answer.error }));
}
