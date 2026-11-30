import type { LicenseChanges } from "../interfaces/LicenseChanges.ts";
import type { LicenseEvent } from "../interfaces/LicenseEvent.ts";
import type { LicenseTransition } from "../interfaces/LicenseTransition.ts";
import type { LicenseTransitionInput } from "../interfaces/LicenseTransitionInput.ts";
import { licenseStatusOf } from "../mappers/licenseStatusOf.ts";

/** Attributes of a license only operators write. */
const OPERATOR_ATTRIBUTES = ["trialEndsAt", "endsAt", "limits"] as const;

/** Milliseconds of one day. */
const DAY_MS = 86_400_000;

/**
 * Decides what an organization's change of its license does (ADR G-0012
 * §12.4): `plan` changes the plan (`license.plan_changed`); `status:
 * active` converts a trial (`activated`), withdraws a cancellation
 * (`reactivated`) or renews an expired license (`activated`, access
 * again); `status: cancelled` ends access at `endsAt` (the trial end for
 * trials) or, without one, at once (`cancelled` and `expired`). Refused:
 * operator-only attributes and `suspended` (`403`), any change of a
 * suspended license (`409` `license_suspended`), cancelling an expired
 * license (`409`), other statuses and unknown plans (`422`).
 */
export function licenseTransitionOf(input: LicenseTransitionInput): LicenseTransition {
  const { license, attributes, now } = input;
  const operatorOnly = OPERATOR_ATTRIBUTES.find((name) => attributes[name] !== undefined);
  if (operatorOnly !== undefined) {
    return refuse(403, "permission_not_held", `${operatorOnly} is written by operators only.`, operatorOnly);
  }
  if (attributes.status === "suspended") {
    return refuse(403, "permission_not_held", "Only operators suspend a license.", "status");
  }
  const status = licenseStatusOf(license, now);
  if (status === "suspended") {
    return refuse(409, "license_suspended", "The license is suspended; only operators change it.");
  }
  if (attributes.plan !== undefined && !input.product.plans.some((plan) => plan.id === attributes.plan)) {
    return refuse(422, "validation_failed", "The product has no such plan.", "plan");
  }
  let changes: LicenseChanges = {};
  const events: LicenseEvent[] = [];
  let access: "grant" | "revoke" | undefined;
  if (attributes.plan !== undefined && attributes.plan !== license.plan) {
    changes = { plan: attributes.plan };
    events.push({ type: "license.plan_changed", data: { previousPlan: license.plan } });
  }
  if (attributes.status === "active" && status !== "active") {
    if (status === "trial") {
      changes = { ...changes, status: "active" };
      events.push({ type: "license.activated", data: {} });
    } else if (status === "cancelled") {
      changes = { ...changes, status: "active", endsAt: null, cancelledAt: null };
      events.push({ type: "license.reactivated", data: {} });
    } else {
      changes = {
        ...changes,
        status: "active",
        endsAt: null,
        cancelledAt: null,
        expiredAt: null,
        dataRetainedUntil: null,
        dataPurgeDueAt: null,
      };
      events.push({ type: "license.activated", data: { renewed: true } });
      access = "grant";
    }
  } else if (attributes.status === "cancelled" && status !== "cancelled") {
    if (status === "expired") return refuse(409, "conflict", "The license has expired already.", "status");
    const endsAt = status === "trial" ? license.trialEndsAt : license.endsAt;
    if (endsAt !== null) {
      changes = { ...changes, status: "cancelled", cancelledAt: now, endsAt };
      events.push({ type: "license.cancelled", data: { endsAt: endsAt.toISOString() } });
    } else {
      const dataRetainedUntil = new Date(now.getTime() + input.dataRetentionDays * DAY_MS);
      changes = { ...changes, status: "expired", cancelledAt: now, expiredAt: now, dataRetainedUntil };
      events.push(
        { type: "license.cancelled", data: {} },
        { type: "license.expired", data: { dataRetainedUntil: dataRetainedUntil.toISOString() } },
      );
      access = "revoke";
    }
  } else if (attributes.status !== undefined && !["active", "cancelled"].includes(attributes.status)) {
    return refuse(
      422,
      "validation_failed",
      `An organization cannot set the status ${attributes.status}.`,
      "status",
    );
  }
  return { kind: "changed", changes, events, ...(access === undefined ? {} : { access }) };
}

/** A refusal with the attribute it concerns. */
function refuse(
  status: 403 | 409 | 422,
  code: string,
  detail: string,
  attribute?: string,
): Extract<LicenseTransition, { kind: "refused" }> {
  return {
    kind: "refused",
    status,
    code,
    detail,
    ...(attribute === undefined ? {} : { pointer: `/data/attributes/${attribute}` }),
  };
}
