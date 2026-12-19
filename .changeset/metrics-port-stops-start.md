---
"@fundusstack/server": minor
"@fundusstack/service-platform": minor
"@fundusstack/service-gateway": minor
---

Every service exposes its metrics, or does not start (policy § 10.2 (1)). Breaking: a Prometheus port that cannot be opened, for example because it is taken, now ends the process with exit code 1 after the error entry `prometheus endpoint cannot listen`; before, the service kept running without metrics.

- `@fundusstack/server`: `createTelemetry` always opens the Prometheus endpoint. `config.prometheus` of `ICreateTelemetryArgs` is required (`telemetryConfigSchema` always fills it in, by default `0.0.0.0:9464`), and `ITelemetry.prometheusUrl` is a `Promise<string>`, never `undefined`. Tests that create telemetry pass `prometheus: { port: 0, host: "127.0.0.1" }`.
- `telemetry.prometheus` keeps only `port` and `host`. Give every service on one host or network namespace a port of its own.
