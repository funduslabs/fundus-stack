---
"@funduslabs/service-platform": minor
---

**Breaking:** stored secrets are envelope encrypted with a data key per
tenant. `platform.mfa.encryptionKeys`, `platform.webhooks.encryptionKeys` and
`platform.signingKeys.encryptionKeys` are replaced by `platform.keyManagement`
(a master key file, or OpenBao or HashiCorp Vault transit); the chart's Secret
holds `master-key` instead of the three keys, and the compose setup
`PLATFORM_MASTER_KEY`. Secrets written before are not read: recreate the
database.
