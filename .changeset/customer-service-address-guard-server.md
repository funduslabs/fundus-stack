---
"@fundusstack/server": minor
---

`AddressGuard.guardAgent(agent)` checks every connection of an agent made elsewhere, such as one that presents a client
certificate, as `createAgent` does: IP literals before connecting, host names on the address dialled with the guard's
lookup, which replaces one of the agent or the request (FUN-293).
