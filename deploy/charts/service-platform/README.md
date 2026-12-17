# Helm chart service-platform

service-platform, the authorisation server, tenants, users, the authorisation API, the registry and webhooks of the platform, behind service-gateway. Its NetworkPolicy lets in only the gateway and the pods of the installation, and with mutual TLS only peers with a certificate of the internal authority. It serves the host page from the image of app-platform until FUN-157.

The platform needs all three of its deployables, so install the platform chart
[`fundus-platform`](../fundus-platform/README.md), which includes this chart and sets its values under `service-platform:`. Its
README describes every value. This chart's `version` and `appVersion` follow `apps/service-platform/package.json`, and it is
published as `oci://ghcr.io/funduslabs/charts/service-platform` with the image `ghcr.io/funduslabs/service-platform` of the same version.
