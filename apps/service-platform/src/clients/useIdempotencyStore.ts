import { type IMemoized, memoize } from "@fundusstack/core";
import { createValkeyIdempotencyStore, type IIdempotencyStore } from "@fundusstack/server";
import { valueOrExit } from "../services/valueOrExit.ts";
import { useValkey } from "./useValkey.ts";

/** The `Idempotency-Key` records, in Valkey. */
export const useIdempotencyStore: IMemoized<IIdempotencyStore> = memoize(() =>
  valueOrExit(createValkeyIdempotencyStore({ valkey: useValkey(), service: "platform" })),
);
