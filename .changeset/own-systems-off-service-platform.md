---
"@fundusstack/service-platform": minor
---

In a demo, the platform refuses with `403` `feature_off_in_demo` to add or change webhooks, secret sources, identity
providers, customer services, customer modules and stored secrets, for the owner too. Reading and deleting stay possible;
every other tenant is unaffected.
