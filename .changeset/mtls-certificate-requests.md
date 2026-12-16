---
"@fundusstack/mtls": minor
---

Add certificates whose private key never leaves the process that uses it: `createCertificateRequest` and
`signCertificateRequest` (the authority chooses subject, names and usages), `createRenewingCertificate` (renewed by
request after two thirds of its life, the old one used meanwhile) and `createClientAgent`.
