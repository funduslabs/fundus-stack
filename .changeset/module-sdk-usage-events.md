---
"@fundusstack/module-sdk": minor
---

Modules can report how their flows end and which errors their interface had: `useUsageFlow` for a form or dialog, `useUsage` for the rest. A module of the installation receives these usage events with a plugin of the new extension point `platform.usage-receivers`; without one, nothing is collected. No event has an address, an ID, a text or the message of an error. For tests there are `createFakeUsageReceiver` and `usageReceiver` of `createTestPlatform`. `SecretCreateForm` takes `onRefused`.
