import { type IMemoized, memoize } from "@fundusstack/core";
import { createValkeyIdempotencyStore, type IdempotencyStore } from "@fundusstack/server";
import { valueOrExit } from "../services/valueOrExit.ts";
import { useValkey } from "./useValkey.ts";

/** The `Idempotency-Key` records, in Valkey. */
export const useIdempotencyStore: IMemoized<IdempotencyStore> = memoize(() =>
  valueOrExit(createValkeyIdempotencyStore({ valkey: useValkey(), service: "platform" })),
);
