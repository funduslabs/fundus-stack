---
"@fundusstack/ui": minor
---

The value in `SecretCreateForm` and `SecretReplaceForm` keeps its line breaks, so a pasted PEM key is stored as it was pasted. The input stays masked and grows with the lines of the value; Enter submits while it is masked and adds a line while the value is shown.
