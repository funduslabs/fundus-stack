import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createRealtimeHub } from "../services/createRealtimeHub.ts";
import type { IRealtimeHub } from "../interfaces/IRealtimeHub.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** Realtime fan-out between replicas (Valkey pub/sub). */
export const useRealtimeHub: IMemoized<IRealtimeHub> = memoize(() =>
  createRealtimeHub({ config: usePlatformConfig(), logger: useLogger() }),
);
