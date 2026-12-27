import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createValkeyIdempotencyStore, type IIdempotencyStore } from "@fundusstack/server-sdk/http";
import { valueOrExit } from "../services/valueOrExit.ts";
import { useValkey } from "./useValkey.ts";

/** The `Idempotency-Key` records, in Valkey. */
export const useIdempotencyStore: IMemoized<IIdempotencyStore> = memoize(() =>
  valueOrExit(createValkeyIdempotencyStore({ valkey: useValkey(), service: "platform" })),
);
