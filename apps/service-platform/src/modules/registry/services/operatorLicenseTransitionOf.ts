import { isDeepStrictEqual } from "node:util";
import type { LicenseChanges } from "../interfaces/LicenseChanges.ts";
import type { LicenseEvent } from "../interfaces/LicenseEvent.ts";
import type { LicenseTransition } from "../interfaces/LicenseTransition.ts";
import type { LicenseTransitionInput } from "../interfaces/LicenseTransitionInput.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";
import { pastDateOf } from "../mappers/pastDateOf.ts";
import { operatorStatusTransitionOf } from "./operatorStatusTransitionOf.ts";
import { refuseLicenseChange } from "./refuseLicenseChange.ts";

/**
 * Decides what an operator's change of a license does (ADR G-0012 §12.9):
 * the status as `operatorStatusTransitionOf` says, a new `plan`
 * (`license.plan_changed`), and new `trialEndsAt`, `endsAt` or `limits`
 * (`license.updated` with the changed names). Unknown plans and dates that
 * do not lie in the future are `422`.
 */
export function operatorLicenseTransitionOf(input: LicenseTransitionInput): LicenseTransition {
  const { license, attributes, now } = input;
  if (attributes.plan !== undefined && !input.product.plans.some((plan) => plan.id === attributes.plan)) {
    return refuseLicenseChange(422, "validation_failed", "The product has no such plan.", "plan");
  }
  const past = pastDateOf({ dates: attributes, now });
  if (past !== undefined) {
    return refuseLicenseChange(422, "validation_failed", `${past} must lie in the future.`, past);
  }
  const status = operatorStatusTransitionOf({ ...input, current: licenseStatusOf(license, now) });
  if (status.kind === "refused") return status;
  const events: LicenseEvent[] = [...status.events];
  let changes: LicenseChanges = { ...status.changes };
  if (attributes.plan !== undefined && attributes.plan !== license.plan) {
    changes = { ...changes, plan: attributes.plan };
    events.unshift({ type: "license.plan_changed", data: { previousPlan: license.plan } });
  }
  const updated = termChangesOf(input);
  const changed = Object.keys(updated);
  if (changed.length > 0) {
    changes = { ...changes, ...updated };
    events.push({ type: "license.updated", data: { changed } });
  }
  return { ...status, changes, events };
}

/** A date as sent, or null. */
function dateOf(value: string | null): Date | null {
  return value === null ? null : new Date(value);
}

/** The dates and limits an operator changes, only where they differ. */
function termChangesOf(input: LicenseTransitionInput): LicenseChanges {
  const { license, attributes } = input;
  const sameDate = (stored: Date | null, value: string | null): boolean =>
    (stored?.getTime() ?? null) === (dateOf(value)?.getTime() ?? null);
  return {
    ...(attributes.trialEndsAt === undefined || sameDate(license.trialEndsAt, attributes.trialEndsAt)
      ? {}
      : { trialEndsAt: dateOf(attributes.trialEndsAt) }),
    ...(attributes.endsAt === undefined || sameDate(license.endsAt, attributes.endsAt)
      ? {}
      : { endsAt: dateOf(attributes.endsAt) }),
    ...(attributes.limits === undefined || isDeepStrictEqual(attributes.limits, license.limits)
      ? {}
      : { limits: attributes.limits }),
  };
}
