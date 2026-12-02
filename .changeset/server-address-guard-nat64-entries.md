---
"@funduslabs/server": patch
---

The address guard refuses the IPv4 equivalent of a forbidden NAT64 or IPv4-mapped address (a protected host known only by its NAT64 address stays refused over IPv4), and `::1` and `::` keep their IPv6 meaning instead of being read as IPv4-compatible addresses, so `allowLoopback` allows `::1`.
