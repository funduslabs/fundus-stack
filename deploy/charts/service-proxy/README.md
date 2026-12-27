# Helm chart service-proxy

service-proxy, the single entry point of an installation: the Ingress of the platform chart names only its Service. It reaches the platform and the products over mutual TLS with its certificate (CN `service-proxy`), and runs the way out on a Service of its own.

The platform needs all three of its deployables, so install the platform chart
[`fundus-platform`](../fundus-platform/README.md), which includes this chart and sets its values under `service-proxy:`. Its
README describes every value. This chart's `version` and `appVersion` follow `apps/service-proxy/package.json`, and it is
published as `oci://ghcr.io/funduslabs/charts/service-proxy` with the image `ghcr.io/funduslabs/service-proxy` of the same version.
