import { type IMemoized, memoize } from "@fundusstack/core";
import { createRealtimeHub } from "../services/createRealtimeHub.ts";
import type { RealtimeHub } from "../interfaces/RealtimeHub.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** Realtime fan-out between replicas (Valkey pub/sub). */
export const useRealtimeHub: IMemoized<RealtimeHub> = memoize(() =>
  createRealtimeHub({ config: usePlatformConfig(), logger: useLogger() }),
);
