---
"@fundusstack/testing": minor
---

The fixture state is readonly (07 Code style § 7.7 (3)). **Breaking:** a world that extends `IExchangeWorld`
implements `recordExchange(exchange)`, which adds the exchange to its `exchanges`; the steps no longer push to
the array. `IExchangeWorld.exchanges` and `backgroundRequests`, `IFakePlatform.receivedEvents()` and
`IFakeSecretProvider.resolutions` are readonly arrays. "the request I started answers {int}" checks the
started requests oldest first without removing them from `backgroundRequests`.
