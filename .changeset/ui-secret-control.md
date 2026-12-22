---
"@fundusstack/ui": minor
---

Add `SecretControl`, the form control around a secret reference: the chip, a button that opens a popover for a `SecretPicker` or `SecretCreateForm`, and "Remove secret"; label, help text, `required` and `disabled` come from a surrounding `Field`. `SecretReference` takes the status `unknown`, `SecretPicker` an `error`, and it shows its actions only once the entries are loaded, so Enter chooses the first entry. `SecretCreateForm` announces its error and no longer submits a form around it.
