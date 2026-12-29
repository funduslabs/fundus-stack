import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authenticateCaller } from "./authenticateCaller.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/organization/demo-mode`: whether the features the
 * product declares as off in demos are off for the caller's organisation, as
 * `setDemoMode` set it; `503` while it is `unknown`. For a demo also when it
 * was handed over and how many people it has had, if `setDemoMode` said so.
 *
 * @param input - The request.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function getDemoMode(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  const caller = await authenticateCaller(input);
  if (!caller.isOk) return caller;
  const { manifest, tenants } = input.state;
  const { tenantId } = caller.value;
  const tenant = tenants.get(tenantId);
  const mode = tenant?.demoMode;
  if (mode === "unknown") {
    return err({ code: "platform_unavailable", detail: "The fake platform does not say the demo mode." });
  }
  const isActive = mode === "active";
  const offFeatures = isActive
    ? manifest.demoFeatures.map((feature) => `${manifest.slug}.${feature.name}`)
    : [];
  const history = isActive
    ? { handedOverAt: tenant?.handedOverAt?.toISOString(), peopleCount: tenant?.peopleCount }
    : {};
  sendJson(input.response, {
    status: 200,
    body: { data: { type: "demo-modes", id: tenantId, attributes: { isActive, offFeatures, ...history } } },
  });
  return ok(undefined);
}
