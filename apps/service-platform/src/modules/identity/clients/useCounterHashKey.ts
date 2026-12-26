import { hkdfSync } from "node:crypto";
import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/** What the key is for, so that it is no key of anything else made of the same secret. */
const PURPOSE = "fundus:sign-in-counters";

/** Length of the key, that of the hash. */
const KEY_BYTES = 32;

/**
 * The key of the hashes under which the sign-ins and codes of an address are
 * counted (`counterIdOf`), the same on every replica: derived from the secret
 * the platform signs its mails with, which only the mail service has too, and
 * that sees the addresses anyway. A new secret starts the counts again.
 */
export const useCounterHashKey: IMemoized<Buffer> = memoize(() =>
  Buffer.from(hkdfSync("sha256", usePlatformConfig().mail.service.secret, "", PURPOSE, KEY_BYTES)),
);
