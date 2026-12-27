import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";
import { isDemoModeActive } from "../../../services/isDemoModeActive.ts";
import { offFeaturesOf } from "./offFeaturesOf.ts";

/**
 * Whether the caller can have clicked "Talk to us" at a feature: a person, in
 * a tenant whose demo mode is active, at a feature that is off there, and
 * only where the installation wants to know (`demos.shouldReportContact`). The
 * feature is one of the declared names, so no other text gets any further.
 *
 * @param context - The request context.
 * @param tenant - The tenant of the caller.
 * @param feature - The full name of the feature, `<slug>.<name>`.
 * @returns Nothing, or `403` for a service, `409` outside of a demo and while the installation reports no clicks, `422` for another feature.
 */
export function assertDemoContact(
  context: IRequestContext,
  tenant: ITenant,
  feature: string,
): IResult<void, IRequestError> {
  if (context.principal?.type !== "user" || actingServiceOf(context) !== undefined) {
    return err({ code: "forbidden", detail: "Only people ask for a conversation." });
  }
  if (!usePlatformConfig().demos.shouldReportContact || !isDemoModeActive(tenant)) {
    return err({ code: "conflict", detail: "No click is reported in this organization." });
  }
  if (!offFeaturesOf().includes(feature)) {
    return err({
      code: "validation_failed",
      detail: "This feature is not one that is off in demos.",
      source: { pointer: "/data/attributes/feature" },
    });
  }
  return ok(undefined);
}
