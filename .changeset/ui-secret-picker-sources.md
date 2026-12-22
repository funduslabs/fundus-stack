---
"@fundusstack/ui": minor
---

`SecretPicker` says with `isSourceRefused` that the secret source of the folder refuses the platform, and a folder with `isBindable: false` is shown as "Not bindable" and cannot be opened. A click on a folder keeps the focus in the search, so Backspace still goes up a level.
