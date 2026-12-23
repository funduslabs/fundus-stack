# Helm chart service-smtp-mail

The SMTP mail service of Fundus on Kubernetes (`extensions/service-smtp-mail`), an open-source extension: the image
`ghcr.io/funduslabs/service-smtp-mail` with several replicas, which the platform hands its system mails to. The chart's
`version` and `appVersion` follow the package (`scripts/syncChartVersion.ts`), and the release workflow publishes it to
`oci://ghcr.io/funduslabs/charts` with the image of the same version. The platform chart `fundus-platform` includes
it, switched on, as `service-smtp-mail` ([its README](../fundus-platform/README.md#mail)): there it takes the
installation's Secret and the platform finds it without further settings. On its own, it is installed next to the
platform, in the same namespace.

## Install

On its own, the operator brings an SMTP server and a Secret with the service's secrets:

```bash
helm install fundus-smtp-mail oci://ghcr.io/funduslabs/charts/service-smtp-mail --version <version> \
  --set secrets.existingSecret=service-smtp-mail \
  --set config.smtp.host=smtp.example.com \
  --set config.smtp.user=fundus
```

and names it in the section `mail` of the platform's configuration: the URL
`http://<fullname>:3000/api/smtp-mail/v1` and the signing secret of the same Secret. `NOTES.txt` prints both for the
release.

## Secrets

The chart takes no secret value. `secrets.existingSecret` names a Secret with these keys (renamed with `secrets.keys`),
which the Deployment passes as variables that the entry of `fundus.config.yaml` references. Inside `fundus-platform`
it defaults to the installation's Secret, `global.fundus.secretName`; `{{ … }}` in the name is rendered.

| Key                   | Variable              | Entry           | When                           |
| --------------------- | --------------------- | --------------- | ------------------------------ |
| `mail-signing-secret` | `MAIL_SIGNING_SECRET` | `signingSecret` | always                         |
| `smtp-password`       | `SMTP_PASSWORD`       | `smtp.password` | when `config.smtp.user` is set |

The signing secret is the platform's: both sign and check the requests with it.

## Configuration

The chart renders `fundus.config.yaml` with the entry `extensions.smtp-mail` from `config` into a ConfigMap of its own
and rolls the replicas when it changes.

| Value                       | Default    | Meaning                                                |
| --------------------------- | ---------- | ------------------------------------------------------ |
| `config.smtp.host`          | —          | Required: the host name of the SMTP server, rendered   |
| `config.smtp.port`          | `587`      | Its port: 587 for STARTTLS, 465 for implicit TLS       |
| `config.smtp.tls`           | `starttls` | `starttls` or `implicit`                               |
| `config.smtp.isTlsRequired` | `true`     | Whether every mail must go over TLS                    |
| `config.smtp.user`          | —          | The user name; its password comes from the Secret      |
| `config.logLevel`           | `info`     | As in the service's README                             |
| `config.telemetry`          | `{}`       | OTLP export; the Prometheus endpoint follows `metrics` |

The service's [README](../../../extensions/service-smtp-mail/README.md) describes every key and the answers it gives.

## Operation

`replicaCount` (2) replicas, spread over nodes (`podAntiAffinity`), at most one unavailable at a time
(`podDisruptionBudget`). They store no mails and share no state. Each runs as user 1000 with a read-only root file
system; `/tmp` is an `emptyDir`. The probes check only the process: a mail server that is down makes no replica unready,
the platform learns it from `GET /status` and the answers. The NetworkPolicies admit only the platform's pods
(`networkPolicy.platformPodLabels`) to the service's port, and let it reach only DNS, `config.smtp.port` at
`networkPolicy.smtpTo` (every address when empty) and `networkPolicy.egress`. `/metrics` is on `metrics.port` behind
the Service `<fullname>-metrics`, for `networkPolicy.metricsFrom`.

`ci/*-values.yaml` are what CI lints (`helm lint --strict`); CI also starts the image with the configuration of
`ci/production-values.yaml`.
