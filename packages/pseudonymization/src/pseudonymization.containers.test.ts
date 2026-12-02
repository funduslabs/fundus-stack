import { type ApprovalRequest, approveApprovalRequest, createApprovalRequest } from "@funduslabs/approvals";
import type { Actor } from "@funduslabs/core";
import { createSecretResolver, generateDataKey, type SecretProvider } from "@funduslabs/secrets";
import {
  createServiceDatabase,
  type PostgresEndpoint,
  postgresUrl,
  type StartedContainer,
  startPostgres,
  useDatabase,
} from "@funduslabs/testing";
import postgres, { type Sql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createPseudonymizer,
  createSecretPseudonymKeys,
  createSqlErasureJournal,
  type ErasureJournal,
  erasureJournalMigrationSql,
  isPseudonym,
  type Pseudonymizer,
  type PseudonymSql,
  pseudonymMigrationSql,
  reidentificationSubjectType,
} from "./index.ts";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

const SCHEMA = "gateway";
const TABLES = { schema: SCHEMA, prefix: "audit_pseudonym" } as const;
const MAPPING = `"${SCHEMA}"."audit_pseudonym_mapping"`;
const REQUESTER: Actor = { type: "user", id: "usr_requester", displayName: "Requester" };
const APPROVER: Actor = { type: "user", id: "usr_approver" };

/** Key material in the fake key store, by `<tenant>#v<version>`. */
const keyStore = new Map<string, string>();

let postgresContainer: StartedContainer<PostgresEndpoint>;
let product: Sql;
let journalDatabase: Sql;
let superuser: Sql;
let pseudonymizer: Pseudonymizer;
let journal: ErasureJournal;

/** Runs work in a READ COMMITTED transaction of one tenant, the way a service's tenant transaction does. */
function inTenantTransaction<T>(
  sql: Sql,
  tenantId: string,
  work: (tx: PseudonymSql) => Promise<T>,
): Promise<T> {
  return sql.begin(async (transaction) => {
    await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
    return work({ query: (text, parameters) => transaction.unsafe(text, [...parameters]) });
  }) as Promise<T>;
}

function inProduct<T>(tenantId: string, work: (sql: PseudonymSql) => Promise<T>): Promise<T> {
  return inTenantTransaction(product, tenantId, work);
}

function assign(tenantId: string, userId: string): Promise<string> {
  return inProduct(tenantId, (sql) => pseudonymizer.assign({ sql, tenantId, userId }));
}

function forget(tenantId: string, userId: string) {
  return inProduct(tenantId, (sql) => pseudonymizer.forget({ sql, tenantId, userId }));
}

/** Runs the rotation job to the end, one transaction per step. */
async function rotateToEnd(tenantId: string, batchSize = 2): Promise<number> {
  let rotated = 0;
  for (;;) {
    const step = await inProduct(tenantId, (sql) => pseudonymizer.rotateKeys({ sql, tenantId, batchSize }));
    rotated += step.rotated;
    if (step.done) return rotated;
  }
}

/** Every mapping row of a tenant, read past row-level security. */
function mappingRows(tenantId: string) {
  return superuser<{ pseudonym: string; subject: string; lookup: string; key_version: number }[]>`
    select pseudonym, subject, lookup, key_version from ${superuser(SCHEMA)}.audit_pseudonym_mapping
    where tenant_id = ${tenantId} order by pseudonym`;
}

function approvalFor(tenantId: string, pseudonym: string): ApprovalRequest {
  const created = createApprovalRequest({
    tenantId,
    subject: { type: reidentificationSubjectType, id: pseudonym },
    requester: REQUESTER,
    reason: "Suspected data exfiltration",
    policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
  });
  if (!created.ok) throw new Error(created.error.code);
  const approved = approveApprovalRequest({ request: created.value.request, approver: APPROVER, tenantId });
  if (!approved.ok) throw new Error(approved.error.code);
  return approved.value.request;
}

function reidentify(tenantId: string, pseudonym: string, approval = approvalFor(tenantId, pseudonym)) {
  return inProduct(tenantId, (sql) =>
    pseudonymizer.reidentify({ sql, tenantId, pseudonym, approval, requester: REQUESTER }),
  );
}

function addKey(tenantId: string, version: number): void {
  keyStore.set(`${tenantId}#v${version}`, generateDataKey());
}

beforeAll(async () => {
  postgresContainer = await startPostgres({ database: "gateway" });
  const { endpoint } = postgresContainer;
  const journalRoles = await createServiceDatabase({ url: endpoint.url, database: "journal" });
  const journalEndpoint = { ...endpoint, database: journalRoles.database };
  await useDatabase(postgresUrl({ endpoint, role: endpoint.owner }), (sql) =>
    sql.unsafe(`create schema ${SCHEMA};
${pseudonymMigrationSql({ ...TABLES, applicationRole: endpoint.application.user })}`),
  );
  await useDatabase(postgresUrl({ endpoint: journalEndpoint, role: journalRoles.owner }), (sql) =>
    sql.unsafe(`create schema erasure;
${erasureJournalMigrationSql({ schema: "erasure", applicationRole: journalRoles.application.user })}`),
  );
  product = postgres(postgresUrl({ endpoint, role: endpoint.application }), { max: 20, onnotice: () => {} });
  journalDatabase = postgres(postgresUrl({ endpoint: journalEndpoint, role: journalRoles.application }), {
    max: 20,
    onnotice: () => {},
  });
  superuser = postgres(endpoint.url, { max: 2, onnotice: () => {} });
  const vault: SecretProvider<"vault"> = {
    scheme: "vault",
    resolve: (reference, context) => {
      const value = keyStore.get(`${context.tenantId}#${reference.field}`);
      return value === undefined ? Promise.reject(new Error("no such key")) : Promise.resolve({ value });
    },
  };
  journal = createSqlErasureJournal({
    tables: { schema: "erasure" },
    inTenantTransaction: (tenantId, work) => inTenantTransaction(journalDatabase, tenantId, work),
  });
  pseudonymizer = createPseudonymizer({
    tables: TABLES,
    keys: createSecretPseudonymKeys({
      resolver: createSecretResolver([vault]),
      referenceOf: ({ tenantId, version }) => `vault://secret/pseudonym-keys/${tenantId}#v${version}`,
      cacheMs: 0,
    }),
    journal,
    eventPrefix: "mcp_gateway",
    source: "fundus-mcp-gateway",
  });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await Promise.all([product?.end(), journalDatabase?.end(), superuser?.end()]);
  await postgresContainer?.container.stop();
});

describe("assign", () => {
  it("keeps one random pseudonym per subject and tenant, stored only encrypted", async () => {
    addKey("ten_a", 1);
    addKey("ten_b", 1);
    const first = await assign("ten_a", "usr_alice");
    expect(isPseudonym(first)).toBe(true);
    expect(await assign("ten_a", "usr_alice")).toBe(first);
    expect(await assign("ten_a", "usr_bob")).not.toBe(first);
    expect(await assign("ten_b", "usr_alice")).not.toBe(first);
    const rows = await mappingRows("ten_a");
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.key_version).toBe(1);
      expect(row.subject).toMatch(/^v1\.[\w-]{16}\.[\w-]+$/u);
      expect(JSON.stringify(row)).not.toMatch(/alice|bob/u);
    }
  });

  it("gives concurrent first uses of one subject the same pseudonym", async () => {
    const pseudonyms = await Promise.all(Array.from({ length: 12 }, () => assign("ten_a", "usr_carol")));
    expect(new Set(pseudonyms).size).toBe(1);
  });

  it("keeps tenants apart through row-level security", async () => {
    const pseudonym = await assign("ten_a", "usr_dave");
    const seen = await inProduct("ten_b", (sql) =>
      sql.query(`select pseudonym from ${MAPPING} where pseudonym = $1`, [pseudonym]),
    );
    expect(seen).toHaveLength(0);
    const error = await inProduct("ten_b", (sql) =>
      pseudonymizer.assign({ sql, tenantId: "ten_a", userId: "usr_eve" }),
    ).catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: "internal" });
  });

  it("refuses work for one tenant in another tenant's transaction, before touching the journal", async () => {
    addKey("ten_m", 1);
    await forget("ten_m", "usr_m1");
    const error = await inProduct("ten_a", (sql) =>
      pseudonymizer.purgeTenant({ sql, tenantId: "ten_m" }),
    ).catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: "internal" });
    expect(await journal.entries({ tenantId: "ten_m" })).toHaveLength(1);
  });

  it("starts a rotation of a new tenant while its first use runs", async () => {
    for (const tenantId of ["ten_n1", "ten_n2", "ten_n3"]) {
      addKey(tenantId, 1);
      addKey(tenantId, 2);
      const [, started] = await Promise.all([
        assign(tenantId, "usr_n"),
        inProduct(tenantId, (sql) => pseudonymizer.startKeyRotation({ sql, tenantId, version: 2 })),
      ]);
      expect(started.current).toBe(2);
      await rotateToEnd(tenantId);
      expect(await assign(tenantId, "usr_n")).toMatch(/^psn_/u);
    }
  });
});

describe("reidentify", () => {
  it("resolves a pseudonym once per approval and emits only the approval id", async () => {
    const pseudonym = await assign("ten_a", "usr_frank");
    const approval = approvalFor("ten_a", pseudonym);
    const result = await reidentify("ten_a", pseudonym, approval);
    expect(result.userId).toBe("usr_frank");
    expect(result.event).toMatchObject({
      type: "mcp_gateway.pseudonym_reidentified",
      source: "fundus-mcp-gateway",
      tenantId: "ten_a",
      actor: REQUESTER,
      data: { approvalId: approval.id },
    });
    expect(JSON.stringify(result.event)).not.toContain(pseudonym);
    expect(JSON.stringify(result.event)).not.toContain("usr_frank");
    expect(JSON.stringify(result.event)).not.toContain(approval.reason);
    await expect(reidentify("ten_a", pseudonym, approval)).rejects.toMatchObject({
      code: "approval_already_used",
    });
  });

  it("answers an unknown pseudonym with pseudonym_not_found and leaves the approval unused", async () => {
    const pseudonym = await assign("ten_a", "usr_grace");
    const approval = approvalFor("ten_b", pseudonym);
    await expect(reidentify("ten_b", pseudonym, approval)).rejects.toMatchObject({
      code: "pseudonym_not_found",
      status: 404,
    });
    const used = await superuser`
      select 1 from ${superuser(SCHEMA)}.audit_pseudonym_reidentification where approval_id = ${approval.id}`;
    expect(used).toHaveLength(0);
  });
});

describe("forget", () => {
  it("ends re-identification even when the erasure's own transaction rolled back", async () => {
    const pseudonym = await assign("ten_a", "usr_judy");
    await expect(
      inProduct("ten_a", async (sql) => {
        await pseudonymizer.forget({ sql, tenantId: "ten_a", userId: "usr_judy" });
        throw new Error("rollback");
      }),
    ).rejects.toThrow("rollback");
    expect((await mappingRows("ten_a")).map((row) => row.pseudonym)).toContain(pseudonym);
    await expect(reidentify("ten_a", pseudonym)).rejects.toMatchObject({ code: "pseudonym_not_found" });
    await expect(assign("ten_a", "usr_judy")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    expect(await forget("ten_a", "usr_judy")).toEqual({ deleted: true });
  });

  it("never discloses a subject erased concurrently", async () => {
    const pseudonym = await assign("ten_a", "usr_kim");
    const [disclosed] = await Promise.all([
      reidentify("ten_a", pseudonym).then(
        (found) => found.userId,
        (error: unknown) => (error as { code?: string }).code,
      ),
      forget("ten_a", "usr_kim"),
    ]);
    const after = await reidentify("ten_a", pseudonym).catch((error: unknown) => error);
    expect(after).toMatchObject({ code: "pseudonym_not_found" });
    expect(["usr_kim", "pseudonym_not_found"]).toContain(disclosed);
  });

  it("deletes the mapping row and fences the subject, idempotently", async () => {
    const pseudonym = await assign("ten_a", "usr_heidi");
    expect(await forget("ten_a", "usr_heidi")).toEqual({ deleted: true });
    expect(await forget("ten_a", "usr_heidi")).toEqual({ deleted: false });
    expect((await mappingRows("ten_a")).map((row) => row.pseudonym)).not.toContain(pseudonym);
    await expect(assign("ten_a", "usr_heidi")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    await expect(reidentify("ten_a", pseudonym)).rejects.toMatchObject({ code: "pseudonym_not_found" });
    expect(await assign("ten_b", "usr_heidi")).toMatch(/^psn_/u);
  });

  it("fences a subject that never had a pseudonym, and a first use racing the erasure", async () => {
    const results = await Promise.allSettled([
      assign("ten_a", "usr_ivan"),
      inProduct("ten_a", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_a", userId: "usr_ivan" })),
    ]);
    expect(results[1]).toMatchObject({ status: "fulfilled" });
    await expect(assign("ten_a", "usr_ivan")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    const rows = await inProduct("ten_a", (sql) => sql.query(`select pseudonym from ${MAPPING}`, []));
    const live = await Promise.all(
      rows.map((row) => reidentify("ten_a", String(row["pseudonym"])).then((found) => found.userId)),
    );
    expect(live).not.toContain("usr_ivan");
  });
});

describe("key rotation", () => {
  it("re-encrypts every row under the new version while writers of both versions run", async () => {
    addKey("ten_r", 1);
    const users = Array.from({ length: 9 }, (_, index) => `usr_r${index}`);
    const before = await Promise.all(users.map((user) => assign("ten_r", user)));
    addKey("ten_r", 2);
    const started = await inProduct("ten_r", (sql) =>
      pseudonymizer.startKeyRotation({ sql, tenantId: "ten_r", version: 2 }),
    );
    expect(started).toEqual({ current: 2, previous: 1 });
    addKey("ten_r", 3);
    await expect(
      inProduct("ten_r", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_r", version: 3 })),
    ).rejects.toMatchObject({ code: "rotation_running" });
    const [, during, fresh] = await Promise.all([
      rotateToEnd("ten_r"),
      Promise.all(users.map((user) => assign("ten_r", user))),
      Promise.all(["usr_new1", "usr_new2"].map((user) => assign("ten_r", user))),
    ]);
    expect(during).toEqual(before);
    expect(await Promise.all(users.map((user) => assign("ten_r", user)))).toEqual(before);
    const rows = await mappingRows("ten_r");
    expect(rows).toHaveLength(users.length + fresh.length);
    expect(new Set(rows.map((row) => row.key_version))).toEqual(new Set([2]));
    expect(await inProduct("ten_r", (sql) => pseudonymizer.keyVersions({ sql, tenantId: "ten_r" }))).toEqual({
      current: 2,
    });
    expect((await reidentify("ten_r", before[0] ?? "")).userId).toBe("usr_r0");
    await expect(
      inProduct("ten_r", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_r", version: 2 })),
    ).rejects.toMatchObject({ code: "bad_request" });
  });

  it("erases a subject in the middle of a rotation", async () => {
    addKey("ten_s", 1);
    const users = Array.from({ length: 6 }, (_, index) => `usr_s${index}`);
    const pseudonyms = await Promise.all(users.map((user) => assign("ten_s", user)));
    addKey("ten_s", 2);
    await inProduct("ten_s", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_s", version: 2 }));
    await inProduct("ten_s", (sql) => pseudonymizer.rotateKeys({ sql, tenantId: "ten_s", batchSize: 2 }));
    const erased = await Promise.all([
      inProduct("ten_s", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_s", userId: "usr_s0" })),
      inProduct("ten_s", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_s", userId: "usr_s5" })),
      rotateToEnd("ten_s", 1),
    ]);
    expect(erased.slice(0, 2)).toEqual([{ deleted: true }, { deleted: true }]);
    const rows = await mappingRows("ten_s");
    expect(rows.map((row) => row.pseudonym).toSorted()).toEqual(pseudonyms.slice(1, 5).toSorted());
    expect(new Set(rows.map((row) => row.key_version))).toEqual(new Set([2]));
    await expect(assign("ten_s", "usr_s0")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    await expect(assign("ten_s", "usr_s5")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
  });
});

describe("replayErasureJournal", () => {
  it("deletes restored rows of subjects erased after the backup, under any key version", async () => {
    addKey("ten_t", 1);
    const [kept, erasedEarly, erasedLate] = await Promise.all(
      ["usr_kept", "usr_early", "usr_late"].map((user) => assign("ten_t", user)),
    );
    const backup = await mappingRows("ten_t");
    await inProduct("ten_t", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_t", userId: "usr_early" }));
    addKey("ten_t", 2);
    await inProduct("ten_t", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_t", version: 2 }));
    await rotateToEnd("ten_t");
    await inProduct("ten_t", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_t", userId: "usr_late" }));
    // The restore brings back the rows of the backup, under version 1.
    await superuser`delete from ${superuser(SCHEMA)}.audit_pseudonym_mapping where tenant_id = 'ten_t'`;
    for (const row of backup) {
      await superuser`insert into ${superuser(SCHEMA)}.audit_pseudonym_mapping
        (tenant_id, pseudonym, subject, lookup, key_version)
        values ('ten_t', ${row.pseudonym}, ${row.subject}, ${row.lookup}, ${row.key_version})`;
    }
    const replay = await inProduct("ten_t", (sql) =>
      pseudonymizer.replayErasureJournal({ sql, tenantId: "ten_t" }),
    );
    expect(replay).toEqual({ deleted: 2 });
    expect((await mappingRows("ten_t")).map((row) => row.pseudonym)).toEqual([kept]);
    expect([erasedEarly, erasedLate]).not.toContain(kept);
    await expect(assign("ten_t", "usr_late")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
  });
});

describe("purgeTenant", () => {
  function purge(tenantId: string) {
    return inProduct(tenantId, (sql) => pseudonymizer.purgeTenant({ sql, tenantId }));
  }

  it("fences the tenant, deletes its mapping and names every key version to destroy, also on a retry", async () => {
    addKey("ten_p", 3);
    await inProduct("ten_p", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_p", version: 3 }));
    await assign("ten_p", "usr_p1");
    await forget("ten_p", "usr_p2");
    const before = await mappingRows("ten_a");
    expect(await purge("ten_p")).toEqual({ keyVersions: [1, 2, 3] });
    expect(await purge("ten_p")).toEqual({ keyVersions: [1, 2, 3] });
    expect(await mappingRows("ten_p")).toHaveLength(0);
    expect(await mappingRows("ten_a")).toEqual(before);
    await expect(assign("ten_p", "usr_p3")).rejects.toMatchObject({ code: "tenant_purged" });
    expect(await forget("ten_p", "usr_p3")).toEqual({ deleted: false });
    expect(await journal.entries({ tenantId: "ten_p" })).toHaveLength(1);
    await inProduct("ten_p", (sql) => pseudonymizer.finishTenantPurge({ sql, tenantId: "ten_p" }));
    expect(await journal.entries({ tenantId: "ten_p" })).toHaveLength(0);
    await expect(
      inProduct("ten_p", (sql) => pseudonymizer.finishTenantPurge({ sql, tenantId: "ten_p" })),
    ).rejects.toMatchObject({ code: "bad_request" });
    addKey("ten_p", 1);
    expect(await assign("ten_p", "usr_p2")).toMatch(/^psn_/u);
  });

  it("waits for a first use in flight and deletes what it wrote", async () => {
    addKey("ten_q", 1);
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const firstUse = inProduct("ten_q", async (sql) => {
      const pseudonym = await pseudonymizer.assign({ sql, tenantId: "ten_q", userId: "usr_q" });
      await held;
      return pseudonym;
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const purged = purge("ten_q");
    await new Promise((resolve) => setTimeout(resolve, 200));
    release();
    await firstUse;
    expect(await purged).toEqual({ keyVersions: [1] });
    expect(await mappingRows("ten_q")).toHaveLength(0);
  });
});

describe("reidentify and locks", () => {
  it("does not deadlock when the claimer of an approval waits for a subject lock", async () => {
    const pseudonym = await assign("ten_a", "usr_lena");
    const approval = approvalFor("ten_a", pseudonym);
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const first = inProduct("ten_a", async (sql) => {
      await pseudonymizer.assign({ sql, tenantId: "ten_a", userId: "usr_lena" });
      await held;
      return pseudonymizer.reidentify({ sql, tenantId: "ten_a", pseudonym, approval, requester: REQUESTER });
    });
    await new Promise((resolve) => setTimeout(resolve, 200));
    const second = reidentify("ten_a", pseudonym, approval).catch((error: unknown) => error);
    await new Promise((resolve) => setTimeout(resolve, 200));
    release();
    expect((await first).userId).toBe("usr_lena");
    expect(await second).toMatchObject({ code: "approval_already_used" });
  });
});

describe("createSqlErasureJournal", () => {
  it("refuses a transaction of another tenant instead of finding nothing", async () => {
    const misrouted = createSqlErasureJournal({
      tables: { schema: "erasure" },
      inTenantTransaction: (_tenantId, work) => inTenantTransaction(journalDatabase, "ten_other", work),
    });
    await expect(
      misrouted.contains({ tenantId: "ten_a", lookupOf: () => Promise.resolve("x") }),
    ).rejects.toMatchObject({ code: "internal" });
  });
});
