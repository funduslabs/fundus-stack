import {
  type IApprovalRequest,
  approveApprovalRequest,
  createApprovalRequest,
} from "@fundusstack/server-sdk/approvals";
import type { IActor, IIdentifiedActor } from "@fundusstack/platform-sdk/core";
import { describe, expect, it } from "vitest";
import {
  createPseudonym,
  createPseudonymizer as createPseudonymizerResult,
  createSqlPseudonymKeys as createSqlPseudonymKeysResult,
  type IErasureJournal,
  erasureJournalMigrationSql as erasureJournalMigrationSqlResult,
  isPseudonym,
  type IPseudonymKeys,
  type IPseudonymSql,
  pseudonymMigrationSql as pseudonymMigrationSqlResult,
  pseudonymTenantKeyMigrationSql as pseudonymTenantKeyMigrationSqlResult,
  pseudonymousActor as pseudonymousActorResult,
  REIDENTIFICATION_SUBJECT_TYPE,
} from "@fundusstack/server-sdk/pseudonymization";
import { unwrapped } from "./support/unwrapped.ts";

/** `createPseudonymizer` of the package, giving its value and throwing its error. */
const createPseudonymizer = unwrapped(createPseudonymizerResult);

/** `createSqlPseudonymKeys` of the package, giving its value and throwing its error. */
const createSqlPseudonymKeys = unwrapped(createSqlPseudonymKeysResult);

/** `erasureJournalMigrationSql` of the package, giving its value and throwing its error. */
const erasureJournalMigrationSql = unwrapped(erasureJournalMigrationSqlResult);

/** `pseudonymMigrationSql` of the package, giving its value and throwing its error. */
const pseudonymMigrationSql = unwrapped(pseudonymMigrationSqlResult);

/** `pseudonymTenantKeyMigrationSql` of the package, giving its value and throwing its error. */
const pseudonymTenantKeyMigrationSql = unwrapped(pseudonymTenantKeyMigrationSqlResult);

/** `pseudonymousActor` of the package, giving its value and throwing its error. */
const pseudonymousActor = unwrapped(pseudonymousActorResult);

const TENANT = "ten_a";
const REQUESTER: IIdentifiedActor = { type: "user", id: "usr_requester" };
const APPROVER: IIdentifiedActor = { type: "user", id: "usr_approver" };

/** A transaction that must not be reached: the call fails before any SQL. */
const unreachableSql: IPseudonymSql = {
  query: () => Promise.reject(new Error("no SQL expected")),
};

const unusedJournal: IErasureJournal = {
  append: () => Promise.reject(new Error("unused")),
  contains: () => Promise.reject(new Error("unused")),
  entries: () => Promise.reject(new Error("unused")),
  prune: () => Promise.reject(new Error("unused")),
  purge: () => Promise.reject(new Error("unused")),
};

const unusedKeys: IPseudonymKeys = {
  keyOf: () => Promise.reject(new Error("unused")),
  createKey: () => Promise.reject(new Error("unused")),
  versionsOf: () => Promise.reject(new Error("unused")),
  destroy: () => Promise.reject(new Error("unused")),
};

const pseudonymizer = createPseudonymizer({
  tables: { schema: "mcp_gateway", prefix: "audit_pseudonym" },
  keys: unusedKeys,
  journal: unusedJournal,
  slug: "mcp-gateway",
});

/** An approved four-eyes re-identification request about a pseudonym. */
function approvedRequest(pseudonym: string, overrides: Partial<IApprovalRequest> = {}): IApprovalRequest {
  const created = createApprovalRequest({
    tenantId: TENANT,
    subject: { type: REIDENTIFICATION_SUBJECT_TYPE, id: pseudonym },
    requester: REQUESTER,
    reason: "Suspected data exfiltration",
    policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
  });
  if (!created.isOk) throw new Error(created.error.code);
  const approved = approveApprovalRequest({
    request: created.value.request,
    approver: APPROVER,
    tenantId: TENANT,
  });
  if (!approved.isOk) throw new Error(approved.error.code);
  return { ...approved.value.request, ...overrides };
}

describe("createPseudonym and isPseudonym", () => {
  it("draws psn_ and 26 lowercase Crockford base32 characters, never twice", () => {
    const pseudonyms = Array.from({ length: 2000 }, () => createPseudonym());
    for (const pseudonym of pseudonyms) expect(pseudonym).toMatch(/^psn_[0-9a-hjkmnp-tv-z]{26}$/u);
    expect(new Set(pseudonyms).size).toBe(pseudonyms.length);
    const characters = new Set(pseudonyms.flatMap((pseudonym) => Array.from(pseudonym.slice(4))));
    expect(characters.size).toBe(32);
  });

  it("is not time-sortable: consecutive pseudonyms share no prefix", () => {
    const first = createPseudonym();
    const later = Array.from({ length: 50 }, () => createPseudonym());
    expect(later.filter((pseudonym) => pseudonym.slice(0, 8) === first.slice(0, 8)).length).toBeLessThan(3);
  });

  it("recognises only the exact form", () => {
    expect(isPseudonym(createPseudonym())).toBe(true);
    expect(isPseudonym("psn_0123456789abcdefghjkmnpqrs")).toBe(true);
    expect(isPseudonym("psn_0123456789ABCDEFGHJKMNPQRS")).toBe(false);
    expect(isPseudonym("psn_0123456789abcdefghijklmnop")).toBe(false);
    expect(isPseudonym("psn_0123456789abcdefghjkmnpqr")).toBe(false);
    expect(isPseudonym("usr_01jh5k7wq9x2y3z4a5b6c7d8e9")).toBe(false);
    expect(isPseudonym(42)).toBe(false);
  });
});

describe("pseudonymousActor", () => {
  it("marks a user actor with a pseudonym, without a display name", () => {
    const pseudonym = createPseudonym();
    expect(pseudonymousActor(pseudonym)).toEqual({ type: "user", id: pseudonym });
  });

  it("refuses to mark a user id", () => {
    expect(() => pseudonymousActor("usr_01jh5k7wq9x2y3z4a5b6c7d8e9")).toThrow(/pseudonym/u);
  });
});

describe("createSqlPseudonymKeys", () => {
  const keys = createSqlPseudonymKeys({
    tables: { schema: "mcp_gateway" },
    dataKeys: { keyRingOf: () => Promise.reject(new Error("unused")) },
  });

  it("refuses a bad version or a key that is not 32 bytes, before touching the database", async () => {
    const input = { sql: unreachableSql, tenantId: TENANT };
    await expect(keys.createKey({ ...input, version: 0 })).rejects.toMatchObject({ code: "bad_request" });
    await expect(keys.importKey({ ...input, version: 0, key: new Uint8Array(32) })).rejects.toMatchObject({
      code: "bad_request",
    });
    await expect(keys.importKey({ ...input, version: 1, key: new Uint8Array(16) })).rejects.toMatchObject({
      code: "bad_request",
    });
  });

  it("refuses names that are not plain identifiers", () => {
    expect(() =>
      createSqlPseudonymKeys({ tables: { schema: "1x" }, dataKeys: { keyRingOf: () => Promise.reject() } }),
    ).toThrow(/schema/u);
  });
});

describe("pseudonymMigrationSql and erasureJournalMigrationSql", () => {
  it("creates tenant tables with forced row-level security and grants only row rights", () => {
    const sql = pseudonymMigrationSql({
      schema: "mcp_gateway",
      prefix: "audit_pseudonym",
      applicationRole: "app",
    });
    for (const table of ["mapping", "key", "reidentification"]) {
      expect(sql).toContain(`alter table "mcp_gateway"."audit_pseudonym_${table}" force row level security;`);
    }
    expect(sql).toContain("unique (tenant_id, lookup)");
    expect(sql).toContain('grant select, insert, delete on "mcp_gateway"."audit_pseudonym_reidentification"');
    const journal = erasureJournalMigrationSql({ schema: "journal", applicationRole: "app" });
    expect(journal).toContain('create table "journal"."pseudonym_erasure"');
    expect(journal).toContain("force row level security");
    expect(journal).not.toMatch(/grant[^;]*update/u);
    const keys = pseudonymTenantKeyMigrationSql({ schema: "mcp_gateway", applicationRole: "app" });
    expect(keys).toContain('create table "mcp_gateway"."pseudonym_tenant_key"');
    expect(keys).toContain('alter table "mcp_gateway"."pseudonym_tenant_key" force row level security;');
    expect(keys).toContain("primary key (tenant_id, version)");
  });

  it("refuses names that are not plain identifiers", () => {
    expect(() => pseudonymMigrationSql({ schema: 'x"; drop', applicationRole: "app" })).toThrow(/schema/u);
    expect(() => pseudonymMigrationSql({ schema: "x", prefix: "A", applicationRole: "app" })).toThrow(
      /prefix/u,
    );
    expect(() => erasureJournalMigrationSql({ schema: "x", applicationRole: "app role" })).toThrow(
      /applicationRole/u,
    );
  });
});

describe("createPseudonymizer", () => {
  it("refuses bad configuration", () => {
    const base = {
      tables: { schema: "mcp_gateway" },
      keys: unusedKeys,
      journal: unusedJournal,
      slug: "mcp-gateway",
    };
    expect(() => createPseudonymizer({ ...base, slug: "mcp_gateway" })).toThrow(/slug/u);
    expect(() => createPseudonymizer({ ...base, initialKeyVersion: 0 })).toThrow(/initialKeyVersion/u);
    expect(() => createPseudonymizer({ ...base, approvalMaxAgeMs: 0 })).toThrow(/approvalMaxAgeMs/u);
    expect(() => createPseudonymizer({ ...base, approvalsValidFrom: new Date(Number.NaN) })).toThrow(
      /approvalsValidFrom/u,
    );
    expect(() => createPseudonymizer({ ...base, tables: { schema: "1x" } })).toThrow(/schema/u);
  });

  it("refuses a blank tenant or user before touching the database", async () => {
    await expect(
      pseudonymizer.assign({ sql: unreachableSql, tenantId: "", userId: "usr_1" }),
    ).rejects.toMatchObject({
      code: "bad_request",
    });
    await expect(
      pseudonymizer.forget({ sql: unreachableSql, tenantId: TENANT, userId: " " }),
    ).rejects.toMatchObject({
      code: "bad_request",
    });
  });
});

describe("Pseudonymizer.reidentify without a valid approval", () => {
  const pseudonym = createPseudonym();

  async function refusal(
    approval: IApprovalRequest,
    requester: IIdentifiedActor = REQUESTER,
    tenantId = TENANT,
  ) {
    return pseudonymizer
      .reidentify({ sql: unreachableSql, tenantId, pseudonym, approval, requester })
      .catch((error: unknown) => error);
  }

  it.each([
    ["of another tenant", approvedRequest(pseudonym, { tenantId: "ten_b" })],
    ["about another pseudonym", approvedRequest(createPseudonym())],
    [
      "about another subject type",
      approvedRequest(pseudonym, { subject: { type: "server", id: pseudonym } }),
    ],
    ["still pending", approvedRequest(pseudonym, { status: "pending", decisions: [] })],
    ["rejected", approvedRequest(pseudonym, { status: "rejected" })],
    [
      "without four eyes",
      approvedRequest(pseudonym, {
        policy: { requiredApprovals: 1, separation: "none", decisionReason: "optional" },
      }),
    ],
    [
      "approved only by the requester",
      approvedRequest(pseudonym, {
        decisions: [
          {
            approver: REQUESTER,
            outcome: "approved",
            decidedAt: new Date().toISOString(),
            isByRequester: true,
          },
        ],
      }),
    ],
    [
      "short of the required approvals",
      approvedRequest(pseudonym, {
        policy: { requiredApprovals: 2, separation: "four_eyes", decisionReason: "optional" },
      }),
    ],
  ])("refuses an approval %s", async (_, approval) => {
    expect(await refusal(approval)).toMatchObject({ code: "reidentification_not_approved", status: 409 });
  });

  it("counts only people as approvers", async () => {
    const decidedAt = new Date().toISOString();
    for (const approver of [
      { type: "service_account", id: "sva_1" },
      { type: "system" },
      { type: "user", id: createPseudonym() },
    ] as IActor[]) {
      const approval = approvedRequest(pseudonym, {
        decisions: [
          { approver: approver as IIdentifiedActor, outcome: "approved", decidedAt, isByRequester: false },
        ],
      });
      expect(await refusal(approval)).toMatchObject({ code: "reidentification_not_approved" });
    }
    const service: IIdentifiedActor = { type: "service_account", id: "sva_1" };
    expect(await refusal(approvedRequest(pseudonym, { requester: service }), service)).toMatchObject({
      code: "reidentification_not_approved",
    });
  });

  it("refuses an approver whose snapshot is a pseudonym", async () => {
    const created = createApprovalRequest({
      tenantId: TENANT,
      subject: { type: REIDENTIFICATION_SUBJECT_TYPE, id: pseudonym },
      requester: REQUESTER,
      reason: "Suspected data exfiltration",
      policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
    });
    if (!created.isOk) throw new Error(created.error.code);
    const approver = { type: "user", id: createPseudonym() } as const;
    const approved = approveApprovalRequest({ request: created.value.request, approver, tenantId: TENANT });
    if (!approved.isOk) throw new Error(approved.error.code);
    expect(await refusal(approved.value.request)).toMatchObject({ code: "reidentification_not_approved" });
  });

  it("refuses an approval older than a day or from before a restore", async () => {
    const approval = approvedRequest(pseudonym);
    const tomorrow = new Date(Date.now() + 25 * 60 * 60_000);
    const late = await pseudonymizer
      .reidentify({
        sql: unreachableSql,
        tenantId: TENANT,
        pseudonym,
        approval,
        requester: REQUESTER,
        now: tomorrow,
      })
      .catch((error: unknown) => error);
    expect(late).toMatchObject({ code: "reidentification_not_approved" });
    const restored = createPseudonymizer({
      tables: { schema: "mcp_gateway" },
      keys: unusedKeys,
      journal: unusedJournal,
      slug: "mcp-gateway",
      approvalsValidFrom: new Date(Date.now() + 60_000),
    });
    const before = await restored
      .reidentify({ sql: unreachableSql, tenantId: TENANT, pseudonym, approval, requester: REQUESTER })
      .catch((error: unknown) => error);
    expect(before).toMatchObject({ code: "reidentification_not_approved" });
  });

  it("refuses a caller who is not the requester, and a pseudonymous requester", async () => {
    expect(await refusal(approvedRequest(pseudonym), APPROVER)).toMatchObject({
      code: "reidentification_not_approved",
    });
    const marked = { type: "user", id: pseudonym } as const;
    expect(await refusal(approvedRequest(pseudonym, { requester: marked }), marked)).toMatchObject({
      code: "reidentification_not_approved",
    });
  });

  it("refuses something that is not a pseudonym", async () => {
    const approval = approvedRequest("usr_1");
    const error = await pseudonymizer
      .reidentify({
        sql: unreachableSql,
        tenantId: TENANT,
        pseudonym: "usr_1",
        approval,
        requester: REQUESTER,
      })
      .catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: "bad_request" });
  });
});
