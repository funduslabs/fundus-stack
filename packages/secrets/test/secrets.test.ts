import { inspect } from "node:util";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  createKeyRing as createKeyRingResult,
  decryptSecret as decryptSecretResult,
  encryptSecret as encryptSecretResult,
  formatSecretUri,
  generateDataKey,
  keyRingSchema,
  needsReEncryption as needsReEncryptionResult,
  isSecretName,
  isSecretPath,
  parseSecretUri,
  reEncryptSecret as reEncryptSecretResult,
  redactSecrets,
  secretUriSchema,
} from "@fundusstack/secrets";
import * as reference from "@fundusstack/secrets/reference";
import { unwrapped } from "./support/unwrapped.ts";

/** `createKeyRing` of the package, giving its value and throwing its error. */
const createKeyRing = unwrapped(createKeyRingResult);

/** `decryptSecret` of the package, giving its value and throwing its error. */
const decryptSecret = unwrapped(decryptSecretResult);

/** `encryptSecret` of the package, giving its value and throwing its error. */
const encryptSecret = unwrapped(encryptSecretResult);

/** `needsReEncryption` of the package, giving its value and throwing its error. */
const needsReEncryption = unwrapped(needsReEncryptionResult);

/** `reEncryptSecret` of the package, giving its value and throwing its error. */
const reEncryptSecret = unwrapped(reEncryptSecretResult);

const KEY_1 = Buffer.alloc(32, 1).toString("base64");
const KEY_2 = Buffer.alloc(32, 2).toString("base64");
const ROW = { tenantId: "ten_a", record: "connection", id: "con_1" };

const ringV1 = createKeyRing({ active: "k1", keys: { k1: KEY_1 } });
const ringV2 = createKeyRing({ active: "k2", keys: { k2: KEY_2, k1: KEY_1 } });

describe("createKeyRing and keyRingSchema", () => {
  it("lists the key ids without exposing key material", () => {
    expect(ringV2.activeKeyId).toBe("k2");
    expect(ringV2.keyIds).toEqual(["k2", "k1"]);
    expect(JSON.stringify(ringV2)).not.toContain(KEY_2);
    expect(inspect(ringV2, { showHidden: true, depth: 5 })).not.toContain(KEY_2);
  });

  it("rejects an active key outside the ring, malformed ids and keys", () => {
    expect(() => createKeyRing({ active: "k9", keys: { k1: KEY_1 } })).toThrow(/active: Must be the id/);
    expect(() => createKeyRing({ active: "a.b", keys: { "a.b": KEY_1 } })).toThrow(/keys\.a\.b: A key id/);
    expect(() => createKeyRing({ active: "k1", keys: { k1: "c2hvcnQ=" } })).toThrow(/base64 of 32 bytes/);
    expect(() => createKeyRing({ active: "k1", keys: {} })).toThrow(/At least one key/);
  });

  it("never repeats a configured value in a message, e.g. a key put into active by mistake", () => {
    let message = "";
    try {
      createKeyRing({ active: KEY_2, keys: { k1: KEY_1 } });
    } catch (error) {
      message = JSON.stringify(error) + String(error);
    }
    expect(message).toMatch(/active/);
    expect(message).not.toContain(KEY_2);
    const result = keyRingSchema.safeParse({ active: KEY_2, keys: { k1: KEY_1 } });
    expect(JSON.stringify(result.error?.issues)).not.toContain(KEY_2);
  });

  it("refuses the same key under two ids", () => {
    expect(() => createKeyRing({ active: "k2", keys: { k1: KEY_1, k2: KEY_1 } })).toThrow(
      /keys\.k2: Every key id needs its own/,
    );
  });

  it("parses a configured key ring into a working key ring", () => {
    const keyRing = keyRingSchema.parse({ active: "k1", keys: { k1: KEY_1 } });
    const ciphertext = encryptSecret({ keyRing, plaintext: "s3cret", associatedData: ROW });
    expect(decryptSecret({ keyRing: ringV1, ciphertext, associatedData: ROW })).toBe("s3cret");
  });

  it("reports problems at their path without the key value", () => {
    const result = z.object({ ring: keyRingSchema }).safeParse({ ring: { active: "k1", keys: { k1: "x" } } });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path.join("."))).toEqual(["ring.keys.k1"]);
  });

  it("generates keys a key ring accepts", () => {
    const key = generateDataKey();
    expect(Buffer.from(key, "base64")).toHaveLength(32);
    expect(createKeyRing({ active: "new", keys: { new: key } }).activeKeyId).toBe("new");
    expect(generateDataKey()).not.toBe(key);
  });
});

describe("encryptSecret and decryptSecret", () => {
  it("round-trips with the active key and a fresh IV every time", () => {
    const first = encryptSecret({ keyRing: ringV1, plaintext: "s3cret ✓", associatedData: ROW });
    const second = encryptSecret({ keyRing: ringV1, plaintext: "s3cret ✓", associatedData: ROW });
    expect(first).toMatch(/^v1\.k1\.[\w-]+\.[\w-]+\.[\w-]+$/);
    expect(first).not.toBe(second);
    expect(first).not.toContain("s3cret");
    expect(decryptSecret({ keyRing: ringV1, ciphertext: first, associatedData: ROW })).toBe("s3cret ✓");
  });

  it("ignores the order of associated data entries", () => {
    const ciphertext = encryptSecret({ keyRing: ringV1, plaintext: "x", associatedData: ROW });
    const reordered = { id: "con_1", record: "connection", tenantId: "ten_a" };
    expect(decryptSecret({ keyRing: ringV1, ciphertext, associatedData: reordered })).toBe("x");
  });

  it("refuses a key id the ring does not hold", () => {
    const ciphertext = encryptSecret({ keyRing: ringV2, plaintext: "x", associatedData: ROW });
    expect(() => decryptSecret({ keyRing: ringV1, ciphertext, associatedData: ROW })).toThrow(
      expect.objectContaining({ code: "encryption_key_unknown", message: 'The key ring holds no key "k2".' }),
    );
  });

  it("authenticates the key id: relabelled, the same key bytes do not decrypt", () => {
    const ringA = createKeyRing({ active: "a", keys: { a: KEY_1 } });
    const ringB = createKeyRing({ active: "b", keys: { b: KEY_1 } });
    const ciphertext = encryptSecret({ keyRing: ringA, plaintext: "x", associatedData: ROW });
    const relabelled = ciphertext.replace(/^v1\.a\./, "v1.b.");
    expect(() => decryptSecret({ keyRing: ringB, ciphertext: relabelled, associatedData: ROW })).toThrow(
      expect.objectContaining({ code: "secret_decryption_failed" }),
    );
  });

  it("refuses a tampered ciphertext", () => {
    const ciphertext = encryptSecret({ keyRing: ringV1, plaintext: "s3cret", associatedData: ROW });
    const parts = ciphertext.split(".");
    const body = Buffer.from(parts[4] ?? "", "base64url");
    body[0] = (body[0] ?? 0) ^ 1;
    parts[4] = body.toString("base64url");
    expect(() =>
      decryptSecret({ keyRing: ringV1, ciphertext: parts.join("."), associatedData: ROW }),
    ).toThrow(expect.objectContaining({ code: "secret_decryption_failed" }));
  });

  it("refuses malformed ciphertexts", () => {
    for (const ciphertext of ["", "v1.k1.a.b", "v2.k1.AAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAA.AA", "a.b.c"]) {
      expect(() => decryptSecret({ keyRing: ringV1, ciphertext, associatedData: ROW })).toThrow(
        expect.objectContaining({ code: "secret_decryption_failed" }),
      );
    }
  });

  it("refuses other associated data: another tenant or another row", () => {
    const ciphertext = encryptSecret({ keyRing: ringV1, plaintext: "s3cret", associatedData: ROW });
    for (const associatedData of [
      { ...ROW, tenantId: "ten_b" },
      { ...ROW, id: "con_2" },
      { tenantId: "ten_a", record: "connection" },
    ]) {
      expect(() => decryptSecret({ keyRing: ringV1, ciphertext, associatedData })).toThrow(
        expect.objectContaining({ code: "secret_decryption_failed" }),
      );
    }
  });

  it("requires associated data", () => {
    expect(() => encryptSecret({ keyRing: ringV1, plaintext: "x", associatedData: {} })).toThrow(
      /associatedData/,
    );
  });

  it("refuses a key ring it did not make", () => {
    const forged = { activeKeyId: "k1", keyIds: ["k1"] };
    expect(() => encryptSecret({ keyRing: forged, plaintext: "x", associatedData: ROW })).toThrow(
      /createKeyRing/,
    );
  });
});

describe("rotation", () => {
  it("decrypts old ciphertexts after rotation and re-encrypts them with the new key", () => {
    const old = encryptSecret({ keyRing: ringV1, plaintext: "s3cret", associatedData: ROW });
    expect(decryptSecret({ keyRing: ringV2, ciphertext: old, associatedData: ROW })).toBe("s3cret");
    expect(needsReEncryption({ keyRing: ringV2, ciphertext: old })).toBe(true);

    const rotated = reEncryptSecret({ keyRing: ringV2, ciphertext: old, associatedData: ROW });
    expect(rotated).toMatch(/^v1\.k2\./);
    expect(needsReEncryption({ keyRing: ringV2, ciphertext: rotated })).toBe(false);
    expect(reEncryptSecret({ keyRing: ringV2, ciphertext: rotated, associatedData: ROW })).toBe(rotated);

    const ringV3 = createKeyRing({ active: "k2", keys: { k2: KEY_2 } });
    expect(decryptSecret({ keyRing: ringV3, ciphertext: rotated, associatedData: ROW })).toBe("s3cret");
  });

  it("does not re-encrypt with other associated data", () => {
    const old = encryptSecret({ keyRing: ringV1, plaintext: "s3cret", associatedData: ROW });
    const other = { ...ROW, tenantId: "ten_b" };
    expect(() => reEncryptSecret({ keyRing: ringV2, ciphertext: old, associatedData: other })).toThrow(
      expect.objectContaining({ code: "secret_decryption_failed" }),
    );
    const current = reEncryptSecret({ keyRing: ringV2, ciphertext: old, associatedData: ROW });
    expect(() => reEncryptSecret({ keyRing: ringV2, ciphertext: current, associatedData: other })).toThrow(
      expect.objectContaining({ code: "secret_decryption_failed" }),
    );
  });
});

describe("secret references", () => {
  it("parses references", () => {
    expect(parseSecretUri("secret://payments/db/DB_PASSWORD")).toEqual({
      folder: "/payments/db",
      name: "DB_PASSWORD",
    });
    expect(parseSecretUri("secret://_TOKEN")).toEqual({ folder: "/", name: "_TOKEN" });
    expect(parseSecretUri("secret://a.b/c-d/e_f/KEY_2")).toEqual({ folder: "/a.b/c-d/e_f", name: "KEY_2" });
  });

  it("rejects anything else", () => {
    for (const text of [
      "",
      "payments/db/DB_PASSWORD",
      "secret:payments/DB_PASSWORD",
      "secret://",
      "secret:///DB_PASSWORD",
      "secret://payments/",
      "secret://payments//DB_PASSWORD",
      "secret://payments/../DB_PASSWORD",
      "secret://./DB_PASSWORD",
      "secret://payments/db_password",
      "secret://payments/1PASSWORD",
      "secret://payments/DB-PASSWORD",
      "secret://pay ments/DB_PASSWORD",
      "secret://payments/DB_PASSWORD?x=1",
      "secret://payments/DB_PASSWORD#x",
      `secret://${"a".repeat(512)}/KEY`,
      `secret://payments/${"A".repeat(129)}`,
      "other://secret/mcp/github#token",
      "${env:TOKEN}",
    ]) {
      expect(parseSecretUri(text)).toBeUndefined();
    }
  });

  it("formats references back to the same text", () => {
    for (const text of ["secret://payments/db/DB_PASSWORD", "secret://TOKEN"]) {
      const uri = parseSecretUri(text);
      expect(uri && formatSecretUri(uri)).toBe(text);
    }
  });

  it("are the same helpers in the entry for browsers", () => {
    expect({ ...reference }).toEqual({ formatSecretUri, isSecretName, isSecretPath, parseSecretUri });
  });

  it("validates references in schemas", () => {
    expect(secretUriSchema.parse("secret://app/KEY")).toEqual({ folder: "/app", name: "KEY" });
    expect(secretUriSchema.safeParse("other://kv/app#key").error?.issues[0]?.message).toMatch(/secret:\/\//);
  });

  it("checks names and paths", () => {
    expect(["A", "_", "DB_PASSWORD", "K2", "A".repeat(128)].every(isSecretName)).toBe(true);
    expect(["", "a", "2A", "A-B", "A.B", "A".repeat(129)].some(isSecretName)).toBe(false);
    expect(["/", "/a", "/a/b.c/d-e_f", `/${"a".repeat(511)}`].every(isSecretPath)).toBe(true);
    expect(
      [
        "",
        "a",
        "a/b",
        "/a/",
        "//",
        "/a//b",
        "/.",
        "/..",
        "/a/../b",
        "/a b",
        "/ä",
        `/${"a".repeat(512)}`,
      ].some(isSecretPath),
    ).toBe(false);
  });
});

describe("redactSecrets", () => {
  it("hides fields with secret names, at any depth", () => {
    const fields = {
      user: "ada",
      password: "p",
      client_secret: "c",
      headers: { Authorization: "Bearer abc", accept: "json" },
      connections: [{ refreshToken: "r", tokenCount: 3, secretReference: "secret://app/KEY" }],
    };
    expect(redactSecrets(fields)).toEqual({
      user: "ada",
      password: "[REDACTED]",
      client_secret: "[REDACTED]",
      headers: { Authorization: "[REDACTED]", accept: "json" },
      connections: [{ refreshToken: "[REDACTED]", tokenCount: 3, secretReference: "secret://app/KEY" }],
    });
    expect(fields.password).toBe("p");
  });

  it("hides known secret values inside strings", () => {
    expect(redactSecrets({ msg: "call with abc123 failed: abc123" }, { secrets: ["abc123", ""] })).toEqual({
      msg: "call with [REDACTED] failed: [REDACTED]",
    });
    expect(redactSecrets("abc123", { secrets: ["abc123"] })).toBe("[REDACTED]");
  });

  it("turns errors and other objects into redacted plain data", () => {
    const error = Object.assign(new Error("call with abc123 failed"), { token: "abc123", status: 401 });
    const output = JSON.stringify(redactSecrets({ error }, { secrets: ["abc123"] }));
    expect(output).not.toContain("abc123");
    expect(output).toContain('"token":"[REDACTED]"');
    expect(output).toContain('"message":"call with [REDACTED] failed"');
    expect(output).toContain('"status":401');

    class Connection {
      readonly refreshToken = "r3fresh";
      readonly name = "github";
    }
    const withJson = { toJSON: () => ({ apiKey: "k3y" }) };
    const redacted = JSON.stringify(redactSecrets([new Connection(), withJson, Buffer.from("raw")]));
    expect(redacted).toBe(
      '[{"refreshToken":"[REDACTED]","name":"github"},{"apiKey":"[REDACTED]"},"[REDACTED]"]',
    );
  });

  it("keeps cycles and dates", () => {
    const at = new Date(0);
    const cyclic: Record<string, unknown> = { at, token: "t" };
    cyclic["self"] = cyclic;
    const redacted = redactSecrets(cyclic);
    expect(redacted["self"]).toBe(redacted);
    expect(redacted["at"]).toBe(at);
    expect(redacted["token"]).toBe("[REDACTED]");
  });
});
