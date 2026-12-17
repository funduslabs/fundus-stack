# Helm chart service-gateway

service-gateway, the single entry point of an installation: the Ingress of the platform chart names only its Service. It reaches the platform and the products over mutual TLS with its certificate (CN `service-gateway`), and runs the way out on a Service of its own.

The platform needs all three of its deployables, so install the platform chart
[`fundus-platform`](../fundus-platform/README.md), which includes this chart and sets its values under `service-gateway:`. Its
README describes every value. This chart's `version` and `appVersion` follow `apps/service-gateway/package.json`, and it is
published as `oci://ghcr.io/funduslabs/charts/service-gateway` with the image `ghcr.io/funduslabs/service-gateway` of the same version.
