---
"@fundusstack/service-platform": minor
---

A service of the installation registers the certificate authority of an `https` origin for an organization (FUN-350) with `/api/platform/v1/address-certificate-authorities` (POST, GET, PATCH, DELETE), using its own credential only. An origin has one entry per organization: a second registration is `409` `conflict`, whichever service made the first. The events are `platform.address_certificate_authority.*`, the final deletion of a product's data deletes its entries, and only the gateway can look an entry up (`/_internal/address-certificate-authorities`).
