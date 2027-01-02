import { randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type IApprovalRequest,
  approveApprovalRequest,
  createApprovalRequest,
} from "@fundusstack/server-sdk/approvals";
import { type IIdentifiedActor, ok } from "@fundusstack/platform-sdk/core";
import {
  createDataKeys,
  createFileKeyManagement,
  type IDataKeys,
  type ICreateDataKeysArgs,
  type IDataKeyStore,
  generateDataKey,
  type IStoredDataKey,
} from "@fundusstack/server-sdk/secrets";
import {
  createServiceDatabase,
  type IPostgresEndpoint,
  postgresUrl,
  type IStartedContainer,
  startPostgres,
  useDatabase,
} from "@fundusstack/testing-sdk/environment";
import postgres, { type Sql } from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  createPseudonymizer as createPseudonymizerResult,
  createSqlErasureJournal as createSqlErasureJournalResult,
  createSqlPseudonymKeys as createSqlPseudonymKeysResult,
  type IErasureJournal,
  erasureJournalMigrationSql as erasureJournalMigrationSqlResult,
  isPseudonym,
  type IPseudonymSql,
  pseudonymMigrationSql as pseudonymMigrationSqlResult,
  pseudonymTenantKeyMigrationSql as pseudonymTenantKeyMigrationSqlResult,
  REIDENTIFICATION_SUBJECT_TYPE,
  type ISqlPseudonymKeys,
} from "@fundusstack/server-sdk/pseudonymization";
import { unwrapped, valueOf } from "./support/unwrapped.ts";

/** `createPseudonymizer` of the package, giving its value and throwing its error. */
const createPseudonymizer = unwrapped(createPseudonymizerResult);

/** `createSqlErasureJournal` of the package, giving its value and throwing its error. */
const createSqlErasureJournal = unwrapped(createSqlErasureJournalResult);

/** `createSqlPseudonymKeys` of the package, giving its value and throwing its error. */
const createSqlPseudonymKeys = unwrapped(createSqlPseudonymKeysResult);

/** `erasureJournalMigrationSql` of the package, giving its value and throwing its error. */
const erasureJournalMigrationSql = unwrapped(erasureJournalMigrationSqlResult);

/** `pseudonymMigrationSql` of the package, giving its value and throwing its error. */
const pseudonymMigrationSql = unwrapped(pseudonymMigrationSqlResult);

/** `pseudonymTenantKeyMigrationSql` of the package, giving its value and throwing its error. */
const pseudonymTenantKeyMigrationSql = unwrapped(pseudonymTenantKeyMigrationSqlResult);

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

const SCHEMA = "proxy";
const TABLES = { schema: SCHEMA, prefix: "audit_pseudonym" } as const;
const MAPPING = `"${SCHEMA}"."audit_pseudonym_mapping"`;
const REQUESTER: IIdentifiedActor = { type: "user", id: "usr_requester" };
const APPROVER: IIdentifiedActor = { type: "user", id: "usr_approver" };

/** The data keys of the service, in memory. */
function createMemoryDataKeyStore(): IDataKeyStore & { readonly rows: IStoredDataKey[] } {
  const rows: IStoredDataKey[] = [];
  return {
    rows,
    list: (owner) => Promise.resolve(rows.filter((row) => row.owner === owner)),
    insert: (dataKey) => {
      if (!rows.some((row) => row.owner === dataKey.owner && row.version === dataKey.version)) {
        rows.push(dataKey);
      }
      return Promise.resolve();
    },
    replace: () => Promise.reject(new Error("unused")),
    remove: (owner) => {
      rows.splice(0, rows.length, ...rows.filter((row) => row.owner !== owner));
      return Promise.resolve();
    },
  };
}

const dataKeyStore = createMemoryDataKeyStore();
let dataKeysInput: ICreateDataKeysArgs;
let dataKeys: IDataKeys;
/** The tenant keys as the pseudonymizer gets them, and as the tests call them. */
let sqlKeys: ISqlPseudonymKeys;
let keys: ReturnType<typeof createSqlPseudonymKeys>;
let keyDirectory: string;

let postgresContainer: IStartedContainer<IPostgresEndpoint>;
let product: Sql;
let journalDatabase: Sql;
let superuser: Sql;
let pseudonymizer: ReturnType<typeof createPseudonymizer>;
/** The erasure journal as the pseudonymizer gets it, and as the tests call it. */
let sqlJournal: IErasureJournal;
let journal: ReturnType<typeof createSqlErasureJournal>;

/** Runs work in a READ COMMITTED transaction of one tenant, the way a service's tenant transaction does. */
function inTenantTransaction<T>(
  sql: Sql,
  tenantId: string,
  work: (tx: IPseudonymSql) => Promise<T>,
): Promise<T> {
  return sql.begin(async (transaction) => {
    await transaction`select set_config('app.tenant_id', ${tenantId}, true)`;
    return work({ query: (text, parameters) => transaction.unsafe(text, [...parameters]) });
  }) as Promise<T>;
}

function inProduct<T>(tenantId: string, work: (sql: IPseudonymSql) => Promise<T>): Promise<T> {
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
    if (step.isDone) return rotated;
  }
}

/** Waits until `count` transactions wait for a subject lock. */
async function waitingForSubjectLock(count: number): Promise<void> {
  await expect
    .poll(async () => {
      const [row] = await superuser<{ waiting: number }[]>`
        select count(*)::int as waiting from pg_locks where locktype = 'advisory' and not granted`;
      return row?.waiting;
    })
    .toBe(count);
}

/** Every mapping row of a tenant, read past row-level security. */
function mappingRows(tenantId: string) {
  return superuser<{ pseudonym: string; subject: string; lookup: string; key_version: number }[]>`
    select pseudonym, subject, lookup, key_version from ${superuser(SCHEMA)}.audit_pseudonym_mapping
    where tenant_id = ${tenantId} order by pseudonym`;
}

function approvalFor(tenantId: string, pseudonym: string): IApprovalRequest {
  const created = createApprovalRequest({
    tenantId,
    subject: { type: REIDENTIFICATION_SUBJECT_TYPE, id: pseudonym },
    requester: REQUESTER,
    reason: "Suspected data exfiltration",
    policy: { requiredApprovals: 1, separation: "four_eyes", decisionReason: "optional" },
  });
  if (!created.isOk) throw new Error(created.error.code);
  const approved = approveApprovalRequest({ request: created.value.request, approver: APPROVER, tenantId });
  if (!approved.isOk) throw new Error(approved.error.code);
  return approved.value.request;
}

function reidentify(tenantId: string, pseudonym: string, approval = approvalFor(tenantId, pseudonym)) {
  return inProduct(tenantId, (sql) =>
    pseudonymizer.reidentify({ sql, tenantId, pseudonym, approval, requester: REQUESTER }),
  );
}

/** Every stored tenant key of a tenant, read past row-level security. */
function keyRows(tenantId: string) {
  return superuser<{ version: number; ciphertext: string; created_at: Date }[]>`
    select version, ciphertext, created_at from ${superuser(SCHEMA)}.audit_pseudonym_tenant_key
    where tenant_id = ${tenantId} order by version`;
}

function keyOf(tenantId: string, version: number) {
  return inProduct(tenantId, (sql) => keys.keyOf({ sql, tenantId, version }));
}

function importKey(tenantId: string, key: Uint8Array) {
  return inProduct(tenantId, (sql) => keys.importKey({ sql, tenantId, version: 1, key }));
}

function startRotation(tenantId: string, version: number) {
  return inProduct(tenantId, (sql) => pseudonymizer.startKeyRotation({ sql, tenantId, version }));
}

function purge(tenantId: string) {
  return inProduct(tenantId, (sql) => pseudonymizer.purgeTenant({ sql, tenantId }));
}

function finishPurge(tenantId: string) {
  return inProduct(tenantId, (sql) => pseudonymizer.finishTenantPurge({ sql, tenantId }));
}

beforeAll(async () => {
  postgresContainer = await startPostgres({ database: "proxy" });
  const { endpoint } = postgresContainer;
  const journalRoles = await createServiceDatabase({ url: endpoint.url, database: "journal" });
  const journalEndpoint = { ...endpoint, database: journalRoles.database };
  await useDatabase(postgresUrl({ endpoint, role: endpoint.owner }), (sql) =>
    sql.unsafe(`create schema ${SCHEMA};
${pseudonymMigrationSql({ ...TABLES, applicationRole: endpoint.application.user })}
${pseudonymTenantKeyMigrationSql({ ...TABLES, applicationRole: endpoint.application.user })}`),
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
  keyDirectory = await mkdtemp(join(tmpdir(), "pseudonym-master-key-"));
  await writeFile(join(keyDirectory, "k1"), generateDataKey());
  dataKeysInput = {
    keyManagement: valueOf(createFileKeyManagement({ active: "k1", keys: { k1: join(keyDirectory, "k1") } })),
    store: dataKeyStore,
    cacheTtlMs: 60_000,
  };
  dataKeys = createDataKeys(dataKeysInput);
  sqlKeys = valueOf(createSqlPseudonymKeysResult({ tables: TABLES, dataKeys }));
  keys = unwrapped(() => sqlKeys)();
  sqlJournal = valueOf(
    createSqlErasureJournalResult({
      tables: { schema: "erasure" },
      inTenantTransaction: (tenantId, work) => inTenantTransaction(journalDatabase, tenantId, work),
    }),
  );
  journal = unwrapped(() => sqlJournal)();
  pseudonymizer = createPseudonymizer({
    tables: TABLES,
    keys: sqlKeys,
    journal: sqlJournal,
    slug: "gateway",
  });
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await Promise.all([product?.end(), journalDatabase?.end(), superuser?.end()]);
  await postgresContainer?.container.stop();
  if (keyDirectory !== undefined) await rm(keyDirectory, { recursive: true, force: true });
});

describe("assign", () => {
  it("keeps one random pseudonym per subject and tenant, stored only encrypted", async () => {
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

  it("lets assignments of one subject with a pseudonym run side by side", async () => {
    const pseudonym = await assign("ten_a", "usr_heidi");
    await inProduct("ten_a", async (sql) => {
      expect(await pseudonymizer.assign({ sql, tenantId: "ten_a", userId: "usr_heidi" })).toBe(pseudonym);
      // The transaction above is still open: one that waited for it would never end.
      expect(await assign("ten_a", "usr_heidi")).toBe(pseudonym);
    });
  });

  it("keeps a second first use waiting for the one that writes the pseudonym", async () => {
    let second: Promise<string> = Promise.resolve("");
    const first = await inProduct("ten_a", async (sql) => {
      const assigned = await pseudonymizer.assign({ sql, tenantId: "ten_a", userId: "usr_judy" });
      second = assign("ten_a", "usr_judy");
      await waitingForSubjectLock(1);
      return assigned;
    });
    expect(await second).toBe(first);
  });

  it("keeps an erasure waiting for a running assignment, and a later assignment for the erasure", async () => {
    const pseudonym = await assign("ten_a", "usr_ivan");
    const order: string[] = [];
    let erasure: Promise<unknown> = Promise.resolve();
    let late: Promise<unknown> = Promise.resolve();
    await inProduct("ten_a", async (sql) => {
      expect(await pseudonymizer.assign({ sql, tenantId: "ten_a", userId: "usr_ivan" })).toBe(pseudonym);
      erasure = forget("ten_a", "usr_ivan").then(() => order.push("erased"));
      await waitingForSubjectLock(1);
      // It still sees the mapping row, and the journal does not list the subject yet.
      late = assign("ten_a", "usr_ivan").catch((caught: unknown) => caught);
      await waitingForSubjectLock(2);
      order.push("assigned");
    });
    await erasure;
    expect(order).toEqual(["assigned", "erased"]);
    expect(await late).toMatchObject({ code: "pseudonym_subject_erased" });
    expect((await mappingRows("ten_a")).some((row) => row.pseudonym === pseudonym)).toBe(false);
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
    await forget("ten_m", "usr_m1");
    const error = await inProduct("ten_a", (sql) =>
      pseudonymizer.purgeTenant({ sql, tenantId: "ten_m" }),
    ).catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: "internal" });
    expect(await journal.entries({ tenantId: "ten_m" })).toHaveLength(1);
  });

  it("starts a rotation of a new tenant while its first use runs", async () => {
    for (const tenantId of ["ten_n1", "ten_n2", "ten_n3"]) {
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

describe("createSqlPseudonymKeys", () => {
  it("assigns a pseudonym for a tenant that no configuration mentions, with one new stored key", async () => {
    const tenantId = `ten_${randomUUID()}`;
    expect(await keyRows(tenantId)).toHaveLength(0);
    const pseudonyms = await Promise.all(Array.from({ length: 6 }, () => assign(tenantId, "usr_first")));
    expect(isPseudonym(pseudonyms[0])).toBe(true);
    expect(new Set(pseudonyms).size).toBe(1);
    const rows = await keyRows(tenantId);
    expect(rows.map((row) => row.version)).toEqual([1]);
    expect(rows[0]?.ciphertext).toMatch(/^v1\.1\./u);
    const key = Buffer.from((await keyOf(tenantId, 1)) ?? []);
    expect(key).toHaveLength(32);
    expect(rows[0]?.ciphertext).not.toContain(key.toString("base64url"));
    const again = await inProduct(tenantId, (sql) => keys.createKey({ sql, tenantId, version: 1 }));
    expect(Buffer.from(again)).toEqual(key);
    expect((await reidentify(tenantId, pseudonyms[0] ?? "")).userId).toBe("usr_first");
  });

  it("keeps a tenant's keys to itself: hidden from others and useless when copied", async () => {
    await assign("ten_k1", "usr_1");
    const seen = await inProduct("ten_k2", (sql) => keys.keyOf({ sql, tenantId: "ten_k1", version: 1 }));
    expect(seen).toBeUndefined();
    await superuser`insert into ${superuser(SCHEMA)}.audit_pseudonym_tenant_key (tenant_id, version, ciphertext)
      select 'ten_k2', version, ciphertext from ${superuser(SCHEMA)}.audit_pseudonym_tenant_key
      where tenant_id = 'ten_k1'`;
    await dataKeys.keyRingOf("ten_k2");
    await expect(assign("ten_k2", "usr_1")).rejects.toMatchObject({ code: "secret_decryption_failed" });
    const misrouted = { code: "internal" };
    await expect(
      inProduct("ten_k2", (sql) => keys.destroy({ sql, tenantId: "ten_k1" })),
    ).rejects.toMatchObject(misrouted);
    await expect(
      inProduct("ten_k2", (sql) => keys.reEncryptKeys({ sql, tenantId: "ten_k1" })),
    ).rejects.toMatchObject(misrouted);
    expect(await keyRows("ten_k1")).toHaveLength(1);
  });

  it("never replaces a missing key of a tenant that has mappings, and takes it back with importKey", async () => {
    const pseudonym = await assign("ten_i", "usr_i1");
    const key = (await keyOf("ten_i", 1)) ?? new Uint8Array();
    await superuser`delete from ${superuser(SCHEMA)}.audit_pseudonym_tenant_key where tenant_id = 'ten_i'`;
    await expect(assign("ten_i", "usr_i2")).rejects.toMatchObject({ code: "pseudonym_key_missing" });
    await expect(reidentify("ten_i", pseudonym)).rejects.toMatchObject({ code: "pseudonym_key_missing" });
    expect(await keyRows("ten_i")).toHaveLength(0);

    await importKey("ten_i", key);
    await importKey("ten_i", key);
    await expect(importKey("ten_i", randomBytes(32))).rejects.toMatchObject({
      code: "conflict",
      status: 409,
    });
    expect(await assign("ten_i", "usr_i1")).toBe(pseudonym);
    expect(await keyRows("ten_i")).toHaveLength(1);
  });

  it("moves the stored keys to a new data key without changing a pseudonym", async () => {
    const pseudonym = await assign("ten_d", "usr_d");
    const before = await keyOf("ten_d", 1);
    const immediate = createDataKeys({ ...dataKeysInput, cacheTtlMs: 0 });
    const rotating = createSqlPseudonymKeys({ tables: TABLES, dataKeys: immediate });
    const reEncrypt = () => inProduct("ten_d", (sql) => rotating.reEncryptKeys({ sql, tenantId: "ten_d" }));
    expect(await reEncrypt()).toBe(0);
    await immediate.rotate("ten_d");
    expect(await reEncrypt()).toBe(1);
    expect(await reEncrypt()).toBe(0);
    expect((await keyRows("ten_d"))[0]?.ciphertext).toMatch(/^v1\.2\./u);
    const read = await inProduct("ten_d", (sql) => rotating.keyOf({ sql, tenantId: "ten_d", version: 1 }));
    expect(read).toEqual(before);
    // A service that starts afterwards reads the key with the new data key.
    const later = valueOf(
      createSqlPseudonymKeysResult({ tables: TABLES, dataKeys: createDataKeys(dataKeysInput) }),
    );
    const laterPseudonymizer = createPseudonymizer({
      tables: TABLES,
      keys: later,
      journal: sqlJournal,
      slug: "gateway",
    });
    expect(
      await inProduct("ten_d", (sql) =>
        laterPseudonymizer.assign({ sql, tenantId: "ten_d", userId: "usr_d" }),
      ),
    ).toBe(pseudonym);
  });
});

describe("reidentify", () => {
  it("resolves a pseudonym once per approval and emits only the approval id", async () => {
    const pseudonym = await assign("ten_a", "usr_frank");
    const approval = approvalFor("ten_a", pseudonym);
    const result = await reidentify("ten_a", pseudonym, approval);
    expect(result.userId).toBe("usr_frank");
    expect(result.event).toMatchObject({
      type: "gateway.pseudonym.reidentified",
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
    expect(await forget("ten_a", "usr_judy")).toEqual({ isDeleted: true });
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
    expect(await forget("ten_a", "usr_heidi")).toEqual({ isDeleted: true });
    expect(await forget("ten_a", "usr_heidi")).toEqual({ isDeleted: false });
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
    const users = Array.from({ length: 9 }, (_, index) => `usr_r${index}`);
    const before = await Promise.all(users.map((user) => assign("ten_r", user)));
    const started = await inProduct("ten_r", (sql) =>
      pseudonymizer.startKeyRotation({ sql, tenantId: "ten_r", version: 2 }),
    );
    expect(started).toEqual({ current: 2, previous: 1 });
    await expect(startRotation("ten_r", 3)).rejects.toMatchObject({ code: "rotation_running" });
    expect((await keyRows("ten_r")).map((row) => row.version)).toEqual([1, 2]);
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
    const users = Array.from({ length: 6 }, (_, index) => `usr_s${index}`);
    const pseudonyms = await Promise.all(users.map((user) => assign("ten_s", user)));
    await inProduct("ten_s", (sql) => pseudonymizer.startKeyRotation({ sql, tenantId: "ten_s", version: 2 }));
    await inProduct("ten_s", (sql) => pseudonymizer.rotateKeys({ sql, tenantId: "ten_s", batchSize: 2 }));
    const erased = await Promise.all([
      inProduct("ten_s", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_s", userId: "usr_s0" })),
      inProduct("ten_s", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_s", userId: "usr_s5" })),
      rotateToEnd("ten_s", 1),
    ]);
    expect(erased.slice(0, 2)).toEqual([{ isDeleted: true }, { isDeleted: true }]);
    const rows = await mappingRows("ten_s");
    expect(rows.map((row) => row.pseudonym).toSorted()).toEqual(pseudonyms.slice(1, 5).toSorted());
    expect(new Set(rows.map((row) => row.key_version))).toEqual(new Set([2]));
    await expect(assign("ten_s", "usr_s0")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    await expect(assign("ten_s", "usr_s5")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
  });
});

describe("replayErasureJournal", () => {
  it("deletes restored rows of subjects erased after the backup, under any key version", async () => {
    const [kept, erasedEarly, erasedLate] = await Promise.all(
      ["usr_kept", "usr_early", "usr_late"].map((user) => assign("ten_t", user)),
    );
    const backup = await mappingRows("ten_t");
    await inProduct("ten_t", (sql) => pseudonymizer.forget({ sql, tenantId: "ten_t", userId: "usr_early" }));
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

  it("still knows the subject when the restore also takes away a newer key version", async () => {
    const kept = await assign("ten_u", "usr_kept");
    await assign("ten_u", "usr_gone");
    const backup = await mappingRows("ten_u");
    const backupKeys = await keyRows("ten_u");
    await startRotation("ten_u", 2);
    await rotateToEnd("ten_u");
    await forget("ten_u", "usr_gone");
    // The restore brings back the whole product database: rows, keys and key versions.
    await superuser`delete from ${superuser(SCHEMA)}.audit_pseudonym_mapping where tenant_id = 'ten_u'`;
    for (const row of backup) {
      await superuser`insert into ${superuser(SCHEMA)}.audit_pseudonym_mapping
        (tenant_id, pseudonym, subject, lookup, key_version)
        values ('ten_u', ${row.pseudonym}, ${row.subject}, ${row.lookup}, ${row.key_version})`;
    }
    await superuser`delete from ${superuser(SCHEMA)}.audit_pseudonym_tenant_key where tenant_id = 'ten_u'`;
    for (const row of backupKeys) {
      await superuser`insert into ${superuser(SCHEMA)}.audit_pseudonym_tenant_key
        (tenant_id, version, ciphertext, created_at)
        values ('ten_u', ${row.version}, ${row.ciphertext}, ${row.created_at})`;
    }
    await superuser`update ${superuser(SCHEMA)}.audit_pseudonym_key
      set current_version = 1, previous_version = null where tenant_id = 'ten_u'`;

    const replay = await inProduct("ten_u", (sql) =>
      pseudonymizer.replayErasureJournal({ sql, tenantId: "ten_u" }),
    );
    expect(replay).toEqual({ deleted: 1 });
    expect((await mappingRows("ten_u")).map((row) => row.pseudonym)).toEqual([kept]);
    await expect(assign("ten_u", "usr_gone")).rejects.toMatchObject({ code: "pseudonym_subject_erased" });
    expect(await assign("ten_u", "usr_kept")).toBe(kept);
  });
});

describe("purgeTenant", () => {
  it("destroys the tenant's keys and mapping, fences it and can be repeated", async () => {
    await assign("ten_p", "usr_p1");
    await forget("ten_p", "usr_p2");
    await startRotation("ten_p", 2);
    await rotateToEnd("ten_p");
    await startRotation("ten_p", 3);
    expect((await keyRows("ten_p")).map((row) => row.version)).toEqual([1, 2, 3]);
    const oldKey = await keyOf("ten_p", 1);
    const [others, otherKeys] = [await mappingRows("ten_a"), await keyRows("ten_a")];

    await purge("ten_p");
    await purge("ten_p");
    expect(await keyRows("ten_p")).toHaveLength(0);
    expect(await mappingRows("ten_p")).toHaveLength(0);
    expect(await mappingRows("ten_a")).toEqual(others);
    expect(await keyRows("ten_a")).toEqual(otherKeys);
    await expect(assign("ten_p", "usr_p3")).rejects.toMatchObject({ code: "tenant_purged" });
    await expect(startRotation("ten_p", 4)).rejects.toMatchObject({ code: "tenant_purged" });
    await expect(importKey("ten_p", randomBytes(32))).rejects.toMatchObject({ code: "tenant_purged" });
    expect(await forget("ten_p", "usr_p3")).toEqual({ isDeleted: false });
    await inProduct("ten_p", (sql) => pseudonymizer.replayErasureJournal({ sql, tenantId: "ten_p" }));
    expect(await keyRows("ten_p")).toHaveLength(0);
    expect(await journal.entries({ tenantId: "ten_p" })).not.toHaveLength(0);

    await finishPurge("ten_p");
    expect(await journal.entries({ tenantId: "ten_p" })).toHaveLength(0);
    await expect(finishPurge("ten_p")).rejects.toMatchObject({ code: "bad_request" });
    // A redelivered event runs the whole purge again, also after the service removed the data keys.
    await dataKeys.remove("ten_p");
    await purge("ten_p");
    await finishPurge("ten_p");
    expect(await keyRows("ten_p")).toHaveLength(0);
    expect(dataKeyStore.rows.filter((row) => row.owner === "ten_p")).toHaveLength(0);

    // A tenant that returns starts with a new key.
    expect(await assign("ten_p", "usr_p2")).toMatch(/^psn_/u);
    expect(await keyOf("ten_p", 1)).not.toEqual(oldKey);
  });

  it("waits for a first use in flight and deletes what it wrote", async () => {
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
    await purged;
    expect(await mappingRows("ten_q")).toHaveLength(0);
    expect(await keyRows("ten_q")).toHaveLength(0);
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
      misrouted.contains({ tenantId: "ten_a", lookupOf: () => Promise.resolve(ok("x")) }),
    ).rejects.toMatchObject({ code: "internal" });
  });
});
