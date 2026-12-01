---
"@funduslabs/server": minor
---

Add OpenTelemetry to the server kit (ADR G-0011 §10):

- `createTelemetry({ config, build, logger })` sets up a tracer, a meter with the `http.server.request.duration` histogram, OTLP/HTTP export of traces and metrics when `otlp` is configured, and the Prometheus endpoint `GET /metrics` on a port of its own when `prometheus` is. Nothing is registered globally. `telemetry.meter` is where a product registers its own instruments; `shutdown()` flushes and stops everything.
- `telemetryConfigSchema` is the zod schema of the `telemetry` key a service puts into its section of `fundus.config.yaml` (`otlp.endpoint`, `otlp.headers`, `otlp.exportInterval`, `otlp.sampleRatio`, `prometheus.port`, `prometheus.host`); both parts are off until configured, and the Prometheus endpoint listens on loopback unless `prometheus.host` is set.
- With `telemetry` in the application context (`ServerApplication.telemetry`, optional), `createRequestFieldsMiddleware` runs every request in a server span that continues the caller's W3C `traceparent`, is named after the `operationId` and carries method, status and `error.type` for server errors (no `url.path`: paths carry caller-controlled values). The span's ids are the request's trace context, so logs (`traceId`), `traceresponse` and `formatTraceparent` name the exported span. The request duration is recorded per operation id, method, status and error type.
- `createRequestFields` takes the trace context as an optional third argument.
