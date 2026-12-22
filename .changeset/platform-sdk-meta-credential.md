---
"@fundusstack/platform-sdk": minor
---

Breaking: the clients of service account credentials and webhook subscriptions read the credential from `meta.credential`, so this version needs a platform that answers with it. What they return is unchanged.
