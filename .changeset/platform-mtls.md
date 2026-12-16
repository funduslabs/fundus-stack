---
"@fundusstack/service-platform": minor
---

Mutual TLS inside the installation. With `platform.http.tls` the platform serves only HTTPS, answers no request without a
client certificate of the internal authority (`403` `forbidden`) except `GET` and `HEAD` of `/health/live` and
`/health/ready`, and reads the manifests and module files of the products over mutual TLS, refusing `http:` origins. It
reads renewed certificates without a restart. The image's health check also probes over HTTPS. The compose setup runs
with mutual TLS: `./generate-env.sh` now also creates the internal authority and the certificates
(`./generate-certificates.sh`; run it once in an existing setup). The Helm chart gets `mtls.enabled` (cert-manager), off
by default until the chart includes the gateway.
