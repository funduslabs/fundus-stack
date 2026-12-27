/**
 * @file The behaviour every key management implementation must give
 * `createDataKeys`; run with a file (`dataKeys.test.ts`) and with the transit
 * engine of OpenBao in a container (`dataKeys.container.test.ts`).
 */
import { describe, expect, it } from "vitest";
import {
  createDataKeys as createDataKeysResult,
  type IDataKeyStore,
  decryptSecret as decryptSecretResult,
  encryptSecret as encryptSecretResult,
  INSTALLATION_KEY_OWNER,
  type IKeyManagement,
  needsReEncryption as needsReEncryptionResult,
  reEncryptSecret as reEncryptSecretResult,
  type IStoredDataKey,
} from "@fundusstack/server-sdk/secrets";
import { unwrapped, valueOf } from "./support/unwrapped.ts";

/** `createDataKeys` of the package, giving its value and throwing its error. */
const createDataKeys = unwrapped(createDataKeysResult);

/** `decryptSecret` of the package, giving its value and throwing its error. */
const decryptSecret = unwrapped(decryptSecretResult);

/** `encryptSecret` of the package, giving its value and throwing its error. */
const encryptSecret = unwrapped(encryptSecretResult);

/** `needsReEncryption` of the package, giving its value and throwing its error. */
const needsReEncryption = unwrapped(needsReEncryptionResult);

/** `reEncryptSecret` of the package, giving its value and throwing its error. */
const reEncryptSecret = unwrapped(reEncryptSecretResult);

/** An implementation under test. */
export interface KeyManagementUnderTest {
  /** Key management on the current master key. */
  create(): IKeyManagement;
  /** Rotates the master key and returns key management that wraps with the new one. */
  rotateMasterKey(): Promise<IKeyManagement>;
}

/** A data key store in memory. */
function createMemoryStore(): IDataKeyStore & { readonly rows: IStoredDataKey[] } {
  const rows: IStoredDataKey[] = [];
  const indexOf = (owner: string, version: number): number =>
    rows.findIndex((row) => row.owner === owner && row.version === version);
  return {
    rows,
    list: async (owner) => rows.filter((row) => row.owner === owner),
    insert: async (dataKey) => {
      if (indexOf(dataKey.owner, dataKey.version) === -1) rows.push(dataKey);
    },
    replace: async ({ owner, version, from, to }) => {
      const index = indexOf(owner, version);
      const row = rows[index];
      if (row?.wrappedKey === from) rows[index] = { ...row, wrappedKey: to };
    },
    remove: async (owner) => {
      rows.splice(0, rows.length, ...rows.filter((row) => row.owner !== owner));
    },
  };
}

const ROW = { record: "connection", id: "con_1" };

/** Declares the tests for one implementation. */
export function describeDataKeys(name: string, underTest: () => KeyManagementUnderTest): void {
  describe(`data keys with ${name}`, () => {
    const setUp = () => {
      const store = createMemoryStore();
      const dataKeys = createDataKeys({ keyManagement: underTest().create(), store, cacheTtlMs: 0 });
      return { store, dataKeys };
    };

    it("gives every owner a data key of its own, stored only wrapped", async () => {
      const { store, dataKeys } = setUp();
      const ringA = await dataKeys.keyRingOf("ten_a");
      const ringB = await dataKeys.keyRingOf("ten_b");
      await dataKeys.keyRingOf(INSTALLATION_KEY_OWNER);
      const stored = encryptSecret({ keyRing: ringA, plaintext: "s3cret", associatedData: ROW });
      expect(decryptSecret({ keyRing: ringA, ciphertext: stored, associatedData: ROW })).toBe("s3cret");
      expect(() => decryptSecret({ keyRing: ringB, ciphertext: stored, associatedData: ROW })).toThrow(
        /cannot be decrypted/,
      );
      expect(store.rows.map((row) => row.owner)).toEqual(["ten_a", "ten_b", INSTALLATION_KEY_OWNER]);
      const dataKeysOf = await Promise.all(
        store.rows.map(async (row) => valueOf(await underTest().create().unwrapDataKey(row))),
      );
      expect(new Set(dataKeysOf.map((key) => key.toString("base64"))).size).toBe(3);
      expect(dataKeysOf.every((key) => key.length === 32)).toBe(true);
    });

    it("refuses a wrapped key moved to another owner", async () => {
      const { store, dataKeys } = setUp();
      await dataKeys.keyRingOf("ten_a");
      const [row] = store.rows;
      await expect(
        underTest()
          .create()
          .unwrapDataKey({ wrappedKey: row?.wrappedKey ?? "", owner: "ten_b" })
          .then(valueOf),
      ).rejects.toThrow(/cannot be decrypted|Transit decrypt failed/);
    });

    it("creates one first key when two replicas start at once", async () => {
      const store = createMemoryStore();
      const replica = () =>
        createDataKeys({ keyManagement: underTest().create(), store, cacheTtlMs: 60_000 });
      const [first, second] = await Promise.all([replica().keyRingOf("ten_a"), replica().keyRingOf("ten_a")]);
      const stored = encryptSecret({ keyRing: first, plaintext: "s3cret", associatedData: ROW });
      expect(decryptSecret({ keyRing: second, ciphertext: stored, associatedData: ROW })).toBe("s3cret");
      expect(store.rows).toHaveLength(1);
    });

    it("rotates the master key without encrypting a secret again", async () => {
      const { store, dataKeys } = setUp();
      const before = await dataKeys.keyRingOf("ten_a");
      const stored = encryptSecret({ keyRing: before, plaintext: "s3cret", associatedData: ROW });
      const [old] = store.rows;
      const rotated = createDataKeys({
        keyManagement: await underTest().rotateMasterKey(),
        store,
        cacheTtlMs: 0,
      });
      expect(await rotated.rewrap(["ten_a", "ten_without_keys"])).toBe(1);
      expect(await rotated.rewrap(["ten_a"])).toBe(0);
      expect(store.rows[0]?.wrappedKey).not.toBe(old?.wrappedKey);
      const after = await rotated.keyRingOf("ten_a");
      expect(decryptSecret({ keyRing: after, ciphertext: stored, associatedData: ROW })).toBe("s3cret");
    });

    it("rotates a data key and moves secrets to the new one", async () => {
      const { dataKeys } = setUp();
      const before = await dataKeys.keyRingOf("ten_a");
      const stored = encryptSecret({ keyRing: before, plaintext: "s3cret", associatedData: ROW });
      await dataKeys.rotate("ten_a");
      const keyRing = await dataKeys.keyRingOf("ten_a");
      const input = { keyRing, ciphertext: stored, associatedData: ROW };
      expect(needsReEncryption(input)).toBe(true);
      const moved = reEncryptSecret(input);
      expect(needsReEncryption({ keyRing, ciphertext: moved })).toBe(false);
      expect(decryptSecret({ ...input, ciphertext: moved })).toBe("s3cret");
    });

    it("encrypts with a new data key only once every replica has had time to read it", async () => {
      const store = createMemoryStore();
      const dataKeys = createDataKeys({
        keyManagement: underTest().create(),
        store,
        cacheTtlMs: 60_000,
      });
      await dataKeys.keyRingOf("ten_a");
      await dataKeys.rotate("ten_a");
      const ring = await dataKeys.keyRingOf("ten_a");
      expect(ring.keyIds).toEqual(["1", "2"]);
      expect(ring.activeKeyId).toBe("1");
    });

    it("deletes the data keys of an owner, so its secrets stay unreadable", async () => {
      const { store, dataKeys } = setUp();
      const before = await dataKeys.keyRingOf("ten_a");
      const stored = encryptSecret({ keyRing: before, plaintext: "s3cret", associatedData: ROW });
      await dataKeys.keyRingOf("ten_b");
      await dataKeys.remove("ten_a");
      expect(store.rows.map((row) => row.owner)).toEqual(["ten_b"]);
      const after = await dataKeys.keyRingOf("ten_a");
      expect(() => decryptSecret({ keyRing: after, ciphertext: stored, associatedData: ROW })).toThrow(
        /cannot be decrypted/,
      );
    });
  });
}
