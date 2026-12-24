---
"@fundusstack/testing": minor
---

`IContractService` has two optional members for a service with operations that exist only at another address: `isServed` leaves
them out of the contract feature `authentication`, and `send` lets a scenario of the service call exactly them there with the
same steps. Nothing changes for a service that sets neither.
