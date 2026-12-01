import type { LicenseTransition } from "../interfaces/LicenseTransition.ts";
import type { StatusTransitionInput } from "../interfaces/StatusTransitionInput.ts";
import { licenseGivesAccess } from "../mappers/licenseGivesAccess.ts";
import { refuseLicenseChange } from "./refuseLicenseChange.ts";

/** Milliseconds of one day. */
const DAY_MS = 86_400_000;

/** A transition that changes nothing. */
const UNCHANGED: LicenseTransition = { kind: "changed", changes: {}, events: [] };

/**
 * What an operator's `status` does to a license (ADR G-0012 §12.4, §12.9):
 * `suspended` switches access off (`license.suspended`); `active` lifts a
 * suspension (`license.unsuspended`), converts a trial (`activated`),
 * withdraws a cancellation (`reactivated`) or renews an expired license
 * (`activated`); `trial` lifts a suspension while the trial runs (`409`
 * otherwise); `cancelled` works like the organization's cancellation
 * (`409` for an expired or suspended license). `pending` and `expired`
 * are not set by hand (`422`).
 */
export function operatorStatusTransitionOf(input: StatusTransitionInput): LicenseTransition {
  const { current, license, now } = input;
  const requested = input.attributes.status;
  if (requested === undefined || requested === current) return UNCHANGED;
  if (requested === "suspended") {
    return {
      kind: "changed",
      changes: { status: "suspended" },
      events: [{ type: "license.suspended", data: {} }],
      ...(licenseGivesAccess(current) ? { access: "revoke" as const } : {}),
    };
  }
  if (requested === "active") return activationOf(input);
  if (requested === "trial") {
    const trialEndsAt =
      input.attributes.trialEndsAt === undefined
        ? license.trialEndsAt
        : input.attributes.trialEndsAt === null
          ? null
          : new Date(input.attributes.trialEndsAt);
    if (current !== "suspended" || trialEndsAt === null || trialEndsAt.getTime() <= now.getTime()) {
      return refuseLicenseChange(
        409,
        "conflict",
        "A license returns to trial only from a suspension while its trial runs.",
        "status",
      );
    }
    return {
      kind: "changed",
      changes: { status: "trial" },
      events: [{ type: "license.unsuspended", data: {} }],
      access: "grant",
    };
  }
  if (requested === "cancelled") return cancellationOf(input);
  return refuseLicenseChange(
    422,
    "validation_failed",
    `The status ${requested} is not set by hand.`,
    "status",
  );
}

/** `status: active` from the license's current status. */
function activationOf(input: StatusTransitionInput): LicenseTransition {
  const { current } = input;
  if (current === "suspended") {
    return {
      kind: "changed",
      changes: { status: "active" },
      events: [{ type: "license.unsuspended", data: {} }],
      access: "grant",
    };
  }
  if (current === "trial") {
    return {
      kind: "changed",
      changes: { status: "active" },
      events: [{ type: "license.activated", data: {} }],
    };
  }
  if (current === "cancelled") {
    return {
      kind: "changed",
      changes: { status: "active", endsAt: null, cancelledAt: null },
      events: [{ type: "license.reactivated", data: {} }],
    };
  }
  return {
    kind: "changed",
    changes: {
      status: "active",
      endsAt: null,
      cancelledAt: null,
      expiredAt: null,
      dataRetainedUntil: null,
      dataPurgeDueAt: null,
    },
    events: [{ type: "license.activated", data: { renewed: true } }],
    access: "grant",
  };
}

/** `status: cancelled`: access ends at the trial end or `endsAt`, or at once without one. */
function cancellationOf(input: StatusTransitionInput): LicenseTransition {
  const { current, license, now } = input;
  if (current === "expired" || current === "suspended") {
    return refuseLicenseChange(409, "conflict", `The license is ${current}.`, "status");
  }
  const endsAt = current === "trial" ? license.trialEndsAt : license.endsAt;
  if (endsAt !== null) {
    return {
      kind: "changed",
      changes: { status: "cancelled", cancelledAt: now, endsAt },
      events: [{ type: "license.cancelled", data: { endsAt: endsAt.toISOString() } }],
    };
  }
  const dataRetainedUntil = new Date(now.getTime() + input.dataRetentionDays * DAY_MS);
  return {
    kind: "changed",
    changes: { status: "expired", cancelledAt: now, expiredAt: now, dataRetainedUntil },
    events: [
      { type: "license.cancelled", data: {} },
      { type: "license.expired", data: { dataRetainedUntil: dataRetainedUntil.toISOString() } },
    ],
    access: "revoke",
  };
}
