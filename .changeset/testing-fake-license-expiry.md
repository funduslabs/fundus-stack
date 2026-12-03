---
"@funduslabs/testing": minor
---

The fake platform reports when a license expired: `expiredAt` and `dataRetainedUntil` (equal, since the fake keeps no data after expiry) of an expired license, and `null` otherwise. `FakePlatform.licenseOf(tenantId)` returns the license as the platform reports it now (`FakeLicenseSummary`), so a product's features can build the `license.*` events the platform delivers.
