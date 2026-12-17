# Helm chart app-platform

app-platform, the host app as static files on port 8080. Its NetworkPolicy lets in only service-gateway.

The platform needs all three of its deployables, so install the platform chart
[`fundus-platform`](../fundus-platform/README.md), which includes this chart and sets its values under `app-platform:`. Its
README describes every value. This chart's `version` and `appVersion` follow `apps/app-platform/package.json`, and it is
published as `oci://ghcr.io/funduslabs/charts/app-platform` with the image `ghcr.io/funduslabs/app-platform` of the same version.
