import { inspect } from "node:util";
import { type ApprovalRequest, approveApprovalRequest, createApprovalRequest } from "@funduslabs/approvals";
import type { Actor } from "@funduslabs/core";
import { createSecretResolver, generateDataKey, type SecretProvider } from "@funduslabs/secrets";
import { describe, expect, it } from "vitest";
import {
  createPseudonym,
  createPseudonymizer,
  createSecretPseudonymKeys,
  type ErasureJournal,
  erasureJournalMigrationSql,
  isPseudonym,
  type PseudonymSql,
  pseudonymMigrationSql,
  pseudonymousActor,
  reidentificationSubjectType,
} from "./index.ts";

const TENANT = "ten_a";
const REQUESTER: Actor = { type: "user", id: "usr_requester", displayName: "Requester" };
const APPROVER: Actor = { type: "user", id: "usr_approver" };

/** A transaction that must not be reached: the call fails before any SQL. */
const unreachableSql: PseudonymSql = {
  query: () => Promise.reject(new Error("no SQL expected")),
};

const unusedJournal: ErasureJournal = {
  append: () => Promise.reject(new Error("unused")),
  contains: () => Promise.reject(new Error("unused")),
  entries: () => Promise.reject(new Error("unused")),
  prune: () => Promise.reject(new Error("unused")),
  purge: () => Promise.reject(new Error("unused")),
};

const pseudonymizer = createPseudonymizer({
  tables: { schema: "mcp_gateway", prefix: "audit_pseudonym" },
  keys: { keyOf: () => Promise.reject(new Error("unused")) },
  journal: unusedJournal,
  eventPrefix: "mcp_gateway",
  source: "fundus-mcp-gateway",
});

/** An approved four-eyes re-identification request about a pseudonym. */
function approvedRequest(pseudonym: string, overrides: Partial<ApprovalRequest> = {}): ApprovalRequest {
  const created = createApprovalRequest({
    tenantId: TENANT,
    subject: { type: reidentificationSubjectType, id: pseudonym },
    requester: REQUESTER,
    reason: "Suspected data exfiltration",
    policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
  });
  if (!created.ok) throw new Error(created.error.code);
  const approved = approveApprovalRequest({
    request: created.value.request,
    approver: APPROVER,
    tenantId: TENANT,
  });
  if (!approved.ok) throw new Error(approved.error.code);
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
    expect(pseudonymousActor(pseudonym)).toEqual({ type: "user", id: pseudonym, pseudonymous: true });
  });

  it("refuses to mark a user id", () => {
    expect(() => pseudonymousActor("usr_01jh5k7wq9x2y3z4a5b6c7d8e9")).toThrow(/pseudonym/u);
  });
});

/** A resolver over a fake Vault with the given values, and the calls it got. */
function storeWith(values: Record<string, string>, expiresAt?: Date) {
  const calls: { path: string; tenantId: string }[] = [];
  const vault: SecretProvider<"vault"> = {
    scheme: "vault",
    resolve: (reference, context) => {
      calls.push({ path: `${reference.path}#${reference.field}`, tenantId: context.tenantId });
      const value = values[`${reference.path}#${reference.field}`];
      if (value === undefined) return Promise.reject(new Error("missing"));
      return Promise.resolve(expiresAt === undefined ? { value } : { value, expiresAt });
    },
  };
  return { resolver: createSecretResolver([vault]), calls };
}

describe("createSecretPseudonymKeys", () => {
  const KEY_1 = generateDataKey();
  const KEY_2 = generateDataKey();

  it("resolves each version by its reference with the tenant's context and caches it", async () => {
    const { resolver, calls } = storeWith({ "keys/ten_a#v1": KEY_1, "keys/ten_a#v2": KEY_2 });
    const keys = createSecretPseudonymKeys({
      resolver,
      referenceOf: ({ tenantId, version }) => `vault://secret/keys/${tenantId}#v${version}`,
    });
    const first = await keys.keyOf({ tenantId: TENANT, version: 1 });
    expect(Buffer.from(first).toString("base64")).toBe(KEY_1);
    await keys.keyOf({ tenantId: TENANT, version: 1 });
    expect(Buffer.from(await keys.keyOf({ tenantId: TENANT, version: 2 })).toString("base64")).toBe(KEY_2);
    expect(calls).toEqual([
      { path: "keys/ten_a#v1", tenantId: TENANT },
      { path: "keys/ten_a#v2", tenantId: TENANT },
    ]);
    expect(inspect(keys, { showHidden: true, depth: 5 })).not.toContain(KEY_1);
    first.fill(0);
    const again = await keys.keyOf({ tenantId: TENANT, version: 1 });
    expect(Buffer.from(again).toString("base64")).toBe(KEY_1);
    again.fill(0);
    expect(Buffer.from(await keys.keyOf({ tenantId: TENANT, version: 1 })).toString("base64")).toBe(KEY_1);
  });

  it("resolves again once the secret expired", async () => {
    const { resolver, calls } = storeWith({ "keys/ten_a#v1": KEY_1 }, new Date(Date.now() - 1));
    const keys = createSecretPseudonymKeys({ resolver, referenceOf: () => "vault://secret/keys/ten_a#v1" });
    await keys.keyOf({ tenantId: TENANT, version: 1 });
    await keys.keyOf({ tenantId: TENANT, version: 1 });
    expect(calls).toHaveLength(2);
  });

  it("refuses a value that is not 32 bytes, without repeating it, and a bad version", async () => {
    const short = Buffer.alloc(16, 7).toString("base64");
    const { resolver } = storeWith({ "keys/ten_a#v1": short });
    const keys = createSecretPseudonymKeys({ resolver, referenceOf: () => "vault://secret/keys/ten_a#v1" });
    const error = await keys.keyOf({ tenantId: TENANT, version: 1 }).catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: "invalid_config" });
    expect(JSON.stringify(error) + String(error)).not.toContain(short);
    await expect(keys.keyOf({ tenantId: TENANT, version: 0 })).rejects.toMatchObject({
      code: "invalid_config",
    });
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
      keys: { keyOf: () => Promise.reject(new Error("unused")) },
      journal: unusedJournal,
      eventPrefix: "mcp_gateway",
      source: "fundus-mcp-gateway",
    };
    expect(() => createPseudonymizer({ ...base, eventPrefix: "MCP" })).toThrow(/eventPrefix/u);
    expect(() => createPseudonymizer({ ...base, source: "mcp-gateway" })).toThrow(/source/u);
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

  async function refusal(approval: ApprovalRequest, requester: Actor = REQUESTER, tenantId = TENANT) {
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
            byRequester: true,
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
    expect(await refusal(approval)).toMatchObject({ code: "reidentification_not_approved", status: 403 });
  });

  it("counts only people as approvers", async () => {
    const decidedAt = new Date().toISOString();
    for (const approver of [
      { type: "service_account", id: "sva_1" },
      { type: "system", id: "system" },
      { type: "user", id: createPseudonym(), pseudonymous: true },
    ] as const) {
      const approval = approvedRequest(pseudonym, {
        decisions: [{ approver, outcome: "approved", decidedAt, byRequester: false }],
      });
      expect(await refusal(approval)).toMatchObject({ code: "reidentification_not_approved" });
    }
    const service: Actor = { type: "service_account", id: "sva_1" };
    expect(await refusal(approvedRequest(pseudonym, { requester: service }), service)).toMatchObject({
      code: "reidentification_not_approved",
    });
  });

  it("refuses an approver whose snapshot lost the pseudonymous marker", async () => {
    const created = createApprovalRequest({
      tenantId: TENANT,
      subject: { type: reidentificationSubjectType, id: pseudonym },
      requester: REQUESTER,
      reason: "Suspected data exfiltration",
      policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
    });
    if (!created.ok) throw new Error(created.error.code);
    const approver = { type: "user", id: createPseudonym(), pseudonymous: true } as const;
    const approved = approveApprovalRequest({ request: created.value.request, approver, tenantId: TENANT });
    if (!approved.ok) throw new Error(approved.error.code);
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
      keys: { keyOf: () => Promise.reject(new Error("unused")) },
      journal: unusedJournal,
      eventPrefix: "mcp_gateway",
      source: "fundus-mcp-gateway",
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
    const marked = { type: "user", id: pseudonym, pseudonymous: true } as const;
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
