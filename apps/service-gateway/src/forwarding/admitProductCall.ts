import { FundusError } from "@fundusstack/core";
import { forwardRequest } from "./forwardRequest.ts";
import type { Admission } from "./interfaces/Admission.ts";
import type { AdmissionInput } from "./interfaces/AdmissionInput.ts";

/** Header that asks `service-platform` for the admission instead of the call itself. */
const ADMISSION_HEADER = "x-fundus-admission";

/**
 * Asks `service-platform` whether a call to a product may go on: it sends
 * the request as it came (method, host, path, query, cookie and
 * credentials, but without the body) with `X-Fundus-Admission: 1`. The
 * platform resolves the tenant, authenticates the caller, checks that the
 * product is enabled, applies the rate limits and mints the product JWT.
 * Anything but its `200` is the answer to the client.
 */
export async function admitProductCall(input: AdmissionInput): Promise<Admission> {
  const { application, fields } = input;
  const answer = await forwardRequest({
    fields,
    durations: application.config.durations,
    transport: application.transport,
    base: application.config.platformUrl,
    path: `${input.rawPath}${fields.url.search}`,
    service: "service-platform",
    headers: { [ADMISSION_HEADER]: "1" },
    // A lookup of the client's would ride on the gateway's header.
    withhold: new Set(["x-fundus-lookup"]),
    bodyless: true,
  });
  if (answer.status !== 200) return { granted: false, answer };
  const body = (await answer.json()) as {
    readonly base?: unknown;
    readonly path?: unknown;
    readonly token?: unknown;
    readonly tenantId?: unknown;
    readonly certificateAuthority?: unknown;
  };
  if (typeof body.base !== "string" || typeof body.path !== "string" || typeof body.token !== "string") {
    throw new FundusError("bad_gateway", "service-platform sent no admission.", { status: 502 });
  }
  const tenant =
    typeof body.tenantId === "string" && typeof body.certificateAuthority === "string"
      ? { tenant: { id: body.tenantId, authority: body.certificateAuthority } }
      : {};
  return { granted: true, base: body.base, path: body.path, token: body.token, ...tenant };
}
