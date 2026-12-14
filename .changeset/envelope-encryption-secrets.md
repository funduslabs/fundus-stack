---
"@funduslabs/secrets": minor
---

Envelope encryption: `createDataKeys` keeps one data key per tenant (and one
of the installation), wrapped by an exchangeable key management interface,
with implementations for a key file and for the transit engine of OpenBao and
HashiCorp Vault (`keyManagementSchema`, `createKeyManagement`).
