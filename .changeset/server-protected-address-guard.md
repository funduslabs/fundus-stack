---
"@funduslabs/server": minor
---

Add `createProtectedAddressGuard`: an address guard that also refuses the service's own infrastructure, resolved at start and periodically (one resolution at a time, last snapshot served, abortable first wait, `outbound_guard_unavailable` until every protected host was resolved once). `createAddressGuard` takes `nat64Prefixes` (network-specific `/96` prefixes) and now reads embedded IPv4 from every notation of the IPv4-mapped, IPv4-compatible and NAT64 well-known prefixes, and ignores the zone of a link-local address.
