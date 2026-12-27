import type { IActor, IIdentifiedActor, IResult } from "@fundusstack/platform-sdk/core";
import { describe, expect, it } from "vitest";
import {
  type IApprovalChange,
  type IApprovalFailure,
  type IApprovalPolicy,
  type IApprovalRequest,
  approvalStatusAt,
  approveApprovalRequest,
  createApprovalRequest,
  expireApprovalRequest,
  rejectApprovalRequest,
  withdrawApprovalRequest,
} from "@fundusstack/server-sdk/approvals";

const TENANT = "ten_a";
const requester: IIdentifiedActor = { type: "user", id: "usr_requester" };
const alice: IIdentifiedActor = { type: "user", id: "usr_alice" };
const bob: IIdentifiedActor = { type: "user", id: "usr_bob" };
const created = new Date("2026-12-01T10:00:00.000Z");
const later = new Date("2026-12-01T11:00:00.000Z");
const fourEyes: IApprovalPolicy = {
  requiredApprovals: 1,
  separation: "four_eyes",
  decisionReason: "optional",
};

/** Unwraps a successful result, failing the test otherwise. */
function expectOk(result: IResult<IApprovalChange, IApprovalFailure>): IApprovalChange {
  if (!result.isOk) throw new Error(`expected success, got ${result.error.code}: ${result.error.message}`);
  return result.value;
}

/** Creates a pending request with the given policy and optional expiry. */
function pending(policy: IApprovalPolicy = fourEyes, expiresAt?: Date): IApprovalRequest {
  return expectOk(
    createApprovalRequest({
      tenantId: TENANT,
      subject: { type: "server", id: "srv_1" },
      requester,
      reason: "  Needed for the sales team  ",
      policy,
      now: created,
      ...(expiresAt === undefined ? {} : { expiresAt }),
    }),
  ).request;
}

describe("createApprovalRequest", () => {
  it("creates a pending request and the requested change", () => {
    const change = expectOk(
      createApprovalRequest({
        tenantId: TENANT,
        subject: { type: "server", id: "srv_1" },
        requester,
        reason: " Needed ",
        policy: fourEyes,
        expiresAt: later,
        now: created,
      }),
    );
    expect(change.kind).toBe("requested");
    expect(change.actor).toEqual(requester);
    expect(change.occurredAt).toBe(created.toISOString());
    expect(change.request).toMatchObject({
      tenantId: TENANT,
      subject: { type: "server", id: "srv_1" },
      requester,
      reason: "Needed",
      policy: fourEyes,
      status: "pending",
      decisions: [],
      createdAt: created.toISOString(),
      expiresAt: later.toISOString(),
    });
    expect(change.request.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });

  it("keeps a given id and leaves out a missing expiry", () => {
    const change = expectOk(
      createApprovalRequest({
        id: "apr_fixed",
        tenantId: TENANT,
        subject: { type: "server", id: "srv_1" },
        requester,
        reason: "r",
        policy: fourEyes,
      }),
    );
    expect(change.request.id).toBe("apr_fixed");
    expect(change.request).not.toHaveProperty("expiresAt");
  });

  it.each([
    ["a blank tenant", { tenantId: " " }],
    ["a blank subject id", { subject: { type: "server", id: "" } }],
    ["a blank subject type", { subject: { type: "", id: "srv_1" } }],
    ["a blank reason", { reason: "   " }],
    ["zero required approvals", { policy: { ...fourEyes, requiredApprovals: 0 } }],
    ["fractional required approvals", { policy: { ...fourEyes, requiredApprovals: 1.5 } }],
    ["too many required approvals", { policy: { ...fourEyes, requiredApprovals: 101 } }],
    ["an expiry in the past", { expiresAt: new Date("2026-12-01T09:00:00.000Z") }],
    ["an expiry equal to now", { expiresAt: created }],
    ["an invalid expiry", { expiresAt: new Date("not a date") }],
    ["an invalid now", { now: new Date("not a date") }],
    ["an unknown separation", { policy: { ...fourEyes, separation: "maybe" as "none" } }],
    ["an unknown reason rule", { policy: { ...fourEyes, decisionReason: "later" as "optional" } }],
  ])("refuses %s", (_name, override) => {
    const result = createApprovalRequest({
      tenantId: TENANT,
      subject: { type: "server", id: "srv_1" },
      requester,
      reason: "r",
      policy: fourEyes,
      now: created,
      ...override,
    });
    expect(result).toMatchObject({ isOk: false, error: { code: "invalid_request" } });
  });
});

describe("approveApprovalRequest", () => {
  it("approves with one approval and records who decided", () => {
    const change = expectOk(
      approveApprovalRequest({
        request: pending(),
        approver: alice,
        tenantId: TENANT,
        reason: " ok ",
        now: later,
      }),
    );
    expect(change.kind).toBe("approved");
    expect(change.actor).toEqual(alice);
    expect(change.decision).toEqual({
      approver: alice,
      outcome: "approved",
      reason: "ok",
      decidedAt: later.toISOString(),
      isByRequester: false,
    });
    expect(change.request).toMatchObject({
      status: "approved",
      closedAt: later.toISOString(),
      closedBy: alice,
      decisions: [change.decision],
    });
  });

  it("does not change the request it was given", () => {
    const request = pending();
    expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT }));
    expect(request.status).toBe("pending");
    expect(request.decisions).toEqual([]);
  });

  it("refuses the requester when the request is four-eyes", () => {
    const result = approveApprovalRequest({
      request: pending(),
      approver: { ...requester },
      tenantId: TENANT,
    });
    expect(result).toMatchObject({ isOk: false, error: { code: "approver_is_requester" } });
  });

  it("compares principals by type and id", () => {
    const result = approveApprovalRequest({
      request: pending(),
      approver: { type: "user", id: requester.id },
      tenantId: TENANT,
    });
    expect(result).toMatchObject({ isOk: false, error: { code: "approver_is_requester" } });
    const service = expectOk(
      approveApprovalRequest({
        request: pending(),
        approver: { type: "service_account", id: requester.id },
        tenantId: TENANT,
      }),
    );
    expect(service.kind).toBe("approved");
  });

  it("lets the requester approve without four eyes and records it", () => {
    const change = expectOk(
      approveApprovalRequest({
        request: pending({ requiredApprovals: 1, separation: "none", decisionReason: "optional" }),
        approver: requester,
        tenantId: TENANT,
      }),
    );
    expect(change.kind).toBe("approved");
    expect(change.decision?.isByRequester).toBe(true);
    expect(change.decision).not.toHaveProperty("reason");
  });

  it("needs as many different approvers as the policy requires", () => {
    const request = pending({ requiredApprovals: 2, separation: "four_eyes", decisionReason: "optional" });
    const first = expectOk(
      approveApprovalRequest({ request, approver: alice, tenantId: TENANT, now: later }),
    );
    expect(first.kind).toBe("approval_recorded");
    expect(first.request.status).toBe("pending");
    expect(first.request).not.toHaveProperty("closedAt");
    expect(first.request.decisions).toHaveLength(1);

    const again = approveApprovalRequest({ request: first.request, approver: alice, tenantId: TENANT });
    expect(again).toMatchObject({ isOk: false, error: { code: "already_decided" } });

    const second = expectOk(
      approveApprovalRequest({ request: first.request, approver: bob, tenantId: TENANT }),
    );
    expect(second.kind).toBe("approved");
    expect(second.request.decisions.map((decision) => decision.approver.id)).toEqual([alice.id, bob.id]);
  });

  it("requires a reason when the policy says always", () => {
    const request = pending({ requiredApprovals: 1, separation: "four_eyes", decisionReason: "always" });
    expect(approveApprovalRequest({ request, approver: alice, tenantId: TENANT })).toMatchObject({
      isOk: false,
      error: { code: "reason_required" },
    });
    expect(
      approveApprovalRequest({ request, approver: alice, tenantId: TENANT, reason: "  " }),
    ).toMatchObject({
      isOk: false,
      error: { code: "reason_required" },
    });
    expect(
      expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT, reason: "fine" })).kind,
    ).toBe("approved");
  });

  it("does not require a reason to approve when only rejections need one", () => {
    const request = pending({ requiredApprovals: 1, separation: "four_eyes", decisionReason: "rejection" });
    expect(expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT })).kind).toBe(
      "approved",
    );
  });

  it("refuses principals of another tenant", () => {
    const result = approveApprovalRequest({ request: pending(), approver: alice, tenantId: "ten_b" });
    expect(result).toMatchObject({ isOk: false, error: { code: "tenant_mismatch" } });
  });

  it("refuses a request that is no longer pending", () => {
    const approved = expectOk(
      approveApprovalRequest({ request: pending(), approver: alice, tenantId: TENANT }),
    ).request;
    const result = approveApprovalRequest({ request: approved, approver: bob, tenantId: TENANT });
    expect(result).toMatchObject({ isOk: false, error: { code: "request_closed" } });
  });

  it("refuses an expired request, also at the exact expiry time", () => {
    const request = pending(fourEyes, later);
    expect(approveApprovalRequest({ request, approver: alice, tenantId: TENANT, now: later })).toMatchObject({
      isOk: false,
      error: { code: "request_expired" },
    });
    const before = new Date(later.getTime() - 1);
    expect(
      expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT, now: before })).kind,
    ).toBe("approved");
  });
});

describe("stored requests", () => {
  it.each([
    ["an unknown separation", { separation: "maybe" as "none" }],
    ["an unknown reason rule", { decisionReason: "later" as "optional" }],
    ["a quorum of zero", { requiredApprovals: 0 }],
    ["a quorum that is not a number", { requiredApprovals: "1" as unknown as number }],
    ["a missing quorum", { requiredApprovals: null as unknown as number }],
  ])("refuse decisions under %s", (_name, override) => {
    const request = { ...pending(), policy: { ...fourEyes, requiredApprovals: 2, ...override } };
    expect(approveApprovalRequest({ request, approver: alice, tenantId: TENANT })).toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
  });

  it("count each principal once towards the quorum, even with duplicate stored votes", () => {
    const request = pending({ requiredApprovals: 3, separation: "four_eyes", decisionReason: "optional" });
    const first = expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT })).request;
    const duplicated = { ...first, decisions: [...first.decisions, ...first.decisions] };
    const second = expectOk(approveApprovalRequest({ request: duplicated, approver: bob, tenantId: TENANT }));
    expect(second.kind).toBe("approval_recorded");
  });

  it.each(["not a date", "2099", "2099-02-30T00:00:00.000Z"])(
    "treat a malformed expiry %s as expired",
    (expiresAt) => {
      const request = { ...pending(), expiresAt };
      expect(approveApprovalRequest({ request, approver: alice, tenantId: TENANT })).toMatchObject({
        isOk: false,
        error: { code: "request_expired" },
      });
      expect(approvalStatusAt(request)).toEqual({ isOk: true, value: "expired" });
    },
  );

  it("refuse an invalid now instead of throwing", () => {
    const now = new Date("not a date");
    expect(
      approveApprovalRequest({ request: pending(), approver: alice, tenantId: TENANT, now }),
    ).toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
    expect(
      withdrawApprovalRequest({ request: pending(), actor: requester, tenantId: TENANT, now }),
    ).toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
    expect(
      expireApprovalRequest({ request: pending(), actor: requester, tenantId: TENANT, now }),
    ).toMatchObject({ isOk: false, error: { code: "invalid_request" } });
  });

  it("keep the recorded identities when the caller changes its actor objects", () => {
    const mutableRequester = { type: "user" as const, id: "usr_mutable" };
    const mutableApprover = { type: "user" as const, id: "usr_other" };
    const request = expectOk(
      createApprovalRequest({
        tenantId: TENANT,
        subject: { type: "server", id: "srv_1" },
        requester: mutableRequester,
        reason: "r",
        policy: { requiredApprovals: 2, separation: "four_eyes", decisionReason: "optional" },
      }),
    ).request;
    const first = expectOk(
      approveApprovalRequest({ request, approver: mutableApprover, tenantId: TENANT }),
    ).request;
    mutableRequester.id = "usr_changed";
    mutableApprover.id = "usr_changed_too";
    expect(first.requester.id).toBe("usr_mutable");
    expect(first.decisions[0]?.approver.id).toBe("usr_other");
    expect(
      approveApprovalRequest({
        request: first,
        approver: { type: "user", id: "usr_mutable" },
        tenantId: TENANT,
      }),
    ).toMatchObject({ isOk: false, error: { code: "approver_is_requester" } });
  });
});

describe("a request of the system", () => {
  const system: IActor = { type: "system" };

  /** Creates a pending four-eyes request whose requester is the system. */
  function systemRequest(): IApprovalRequest {
    return expectOk(
      createApprovalRequest({
        tenantId: TENANT,
        subject: { type: "server", id: "srv_1" },
        requester: system,
        reason: "Raised by the product",
        policy: fourEyes,
        now: created,
      }),
    ).request;
  }

  it("records the system as requester, without an id", () => {
    const request = systemRequest();
    expect(request.requester).toEqual({ type: "system" });
    expect(request.requester).not.toHaveProperty("id");
    expect(Object.isFrozen(request.requester)).toBe(true);
  });

  it("lets a principal approve under four eyes, not as the requester", () => {
    const change = expectOk(
      approveApprovalRequest({ request: systemRequest(), approver: alice, tenantId: TENANT }),
    );
    expect(change.kind).toBe("approved");
    expect(change.decision?.isByRequester).toBe(false);
  });

  it("lets a principal reject it", () => {
    const change = expectOk(
      rejectApprovalRequest({ request: systemRequest(), approver: bob, tenantId: TENANT }),
    );
    expect(change.kind).toBe("rejected");
    expect(change.request.closedBy).toEqual(bob);
  });

  it("lets a principal withdraw it", () => {
    const change = expectOk(
      withdrawApprovalRequest({ request: systemRequest(), actor: alice, tenantId: TENANT }),
    );
    expect(change.request.status).toBe("withdrawn");
  });
});

describe("rejectApprovalRequest", () => {
  it("rejects at once, even after earlier approvals", () => {
    const request = pending({ requiredApprovals: 2, separation: "four_eyes", decisionReason: "optional" });
    const first = expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT }));
    const change = expectOk(
      rejectApprovalRequest({
        request: first.request,
        approver: bob,
        tenantId: TENANT,
        reason: "risky",
        now: later,
      }),
    );
    expect(change.kind).toBe("rejected");
    expect(change.decision).toMatchObject({ approver: bob, outcome: "rejected", reason: "risky" });
    expect(change.request).toMatchObject({
      status: "rejected",
      closedAt: later.toISOString(),
      closedBy: bob,
    });
  });

  it("requires a reason when the policy says rejection", () => {
    const request = pending({ requiredApprovals: 1, separation: "four_eyes", decisionReason: "rejection" });
    expect(rejectApprovalRequest({ request, approver: alice, tenantId: TENANT })).toMatchObject({
      isOk: false,
      error: { code: "reason_required" },
    });
  });

  it("refuses the requester when the request is four-eyes", () => {
    expect(
      rejectApprovalRequest({ request: pending(), approver: requester, tenantId: TENANT }),
    ).toMatchObject({
      isOk: false,
      error: { code: "approver_is_requester" },
    });
  });

  it("refuses a principal who already approved", () => {
    const request = pending({ requiredApprovals: 2, separation: "four_eyes", decisionReason: "optional" });
    const first = expectOk(approveApprovalRequest({ request, approver: alice, tenantId: TENANT }));
    expect(
      rejectApprovalRequest({ request: first.request, approver: alice, tenantId: TENANT }),
    ).toMatchObject({
      isOk: false,
      error: { code: "already_decided" },
    });
  });

  it("refuses an expired request", () => {
    const request = pending(fourEyes, later);
    const result = rejectApprovalRequest({ request, approver: alice, tenantId: TENANT, now: later });
    expect(result).toMatchObject({ isOk: false, error: { code: "request_expired" } });
  });
});

describe("withdrawApprovalRequest", () => {
  it("withdraws a pending request", () => {
    const change = expectOk(
      withdrawApprovalRequest({
        request: pending(),
        actor: requester,
        tenantId: TENANT,
        reason: "not needed",
        now: later,
      }),
    );
    expect(change.kind).toBe("withdrawn");
    expect(change.request).toMatchObject({
      status: "withdrawn",
      closedAt: later.toISOString(),
      closedBy: requester,
      withdrawalReason: "not needed",
    });
  });

  it("refuses closed, expired and foreign-tenant requests", () => {
    const approved = expectOk(
      approveApprovalRequest({ request: pending(), approver: alice, tenantId: TENANT }),
    ).request;
    expect(withdrawApprovalRequest({ request: approved, actor: requester, tenantId: TENANT })).toMatchObject({
      isOk: false,
      error: { code: "request_closed" },
    });
    expect(
      withdrawApprovalRequest({
        request: pending(fourEyes, later),
        actor: requester,
        tenantId: TENANT,
        now: later,
      }),
    ).toMatchObject({ isOk: false, error: { code: "request_expired" } });
    expect(
      withdrawApprovalRequest({ request: pending(), actor: requester, tenantId: "ten_b" }),
    ).toMatchObject({
      isOk: false,
      error: { code: "tenant_mismatch" },
    });
  });
});

describe("expireApprovalRequest", () => {
  const system: IActor = { type: "system" };

  it("expires a pending request past its expiry", () => {
    const change = expectOk(
      expireApprovalRequest({
        tenantId: TENANT,
        request: pending(fourEyes, later),
        actor: system,
        now: later,
      }),
    );
    expect(change.kind).toBe("expired");
    expect(change.request).toMatchObject({
      status: "expired",
      closedAt: later.toISOString(),
      closedBy: system,
    });
  });

  it("refuses requests that have not expired or never expire", () => {
    expect(
      expireApprovalRequest({
        tenantId: TENANT,
        request: pending(fourEyes, later),
        actor: system,
        now: created,
      }),
    ).toMatchObject({
      isOk: false,
      error: { code: "not_expired" },
    });
    expect(
      expireApprovalRequest({ tenantId: TENANT, request: pending(), actor: system, now: later }),
    ).toMatchObject({
      isOk: false,
      error: { code: "not_expired" },
    });
  });

  it("refuses a request of another tenant", () => {
    expect(
      expireApprovalRequest({
        request: pending(fourEyes, later),
        tenantId: "ten_b",
        actor: system,
        now: later,
      }),
    ).toMatchObject({ isOk: false, error: { code: "tenant_mismatch" } });
  });

  it("refuses a request that is no longer pending", () => {
    const withdrawn = expectOk(
      withdrawApprovalRequest({
        request: pending(fourEyes, later),
        actor: requester,
        tenantId: TENANT,
        now: created,
      }),
    ).request;
    expect(
      expireApprovalRequest({ tenantId: TENANT, request: withdrawn, actor: system, now: later }),
    ).toMatchObject({
      isOk: false,
      error: { code: "request_closed" },
    });
  });
});

describe("approvalStatusAt", () => {
  it("shows a pending request past its expiry as expired", () => {
    const request = pending(fourEyes, later);
    expect(approvalStatusAt(request, created)).toEqual({ isOk: true, value: "pending" });
    expect(approvalStatusAt(request, later)).toEqual({ isOk: true, value: "expired" });
    expect(approvalStatusAt(pending())).toEqual({ isOk: true, value: "pending" });
  });

  it("fails for an invalid now", () => {
    expect(approvalStatusAt(pending(), new Date("not a date"))).toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
  });

  it("keeps final statuses", () => {
    const approved = expectOk(
      approveApprovalRequest({
        request: pending(fourEyes, later),
        approver: alice,
        tenantId: TENANT,
        now: created,
      }),
    ).request;
    expect(approvalStatusAt(approved, later)).toEqual({ isOk: true, value: "approved" });
  });
});
