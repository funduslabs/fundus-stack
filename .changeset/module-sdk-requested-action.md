---
"@funduslabs/module-sdk": minor
---

New `useRequestedAction(action, onRequest)`: a page answers a command of the host's command menu (`?action=<action>`, from `commands` of the manifest) by calling `onRequest` once, for example to open its create dialog, and the parameter is removed from the address so going back or reloading does not repeat it.
