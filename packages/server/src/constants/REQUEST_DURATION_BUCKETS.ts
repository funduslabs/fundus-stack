/**
 * Bucket boundaries of `http.server.request.duration` in seconds: the
 * OpenTelemetry HTTP defaults, with finer buckets below 5 ms for services
 * with tight latency targets.
 */
export const REQUEST_DURATION_BUCKETS: number[] = [
  0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.075, 0.1, 0.25, 0.5, 0.75, 1, 2.5, 5, 7.5, 10,
] as const;
