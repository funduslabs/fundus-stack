---
"@fundusstack/module-sdk": minor
---

A module can ask the person who signed in something, with a plugin of the new extension point `platform.sign-in-questions` that renders a `SignInQuestion`: a dialog in the corner that leaves the page usable, one question at a time. With `platform.account.sections` it adds a section to the profile of each person. A plugin of `platform.usage-receivers` can load a function that connects and disconnects its receiver itself (`IConnectUsageReceiver`), so nothing listens before a person agreed.
