---
"@fundusstack/ui": minor
---

`KbdShortcut` takes `decorative`: the keys are drawn as generated content and
hidden from assistive technology, so a control around them keeps its label as
its visible text (WCAG 2.5.3, Label in Name). `CommandMenuTrigger` uses it, and
`Avatar` draws its initials the same way, so the name of a button with an
avatar and a name starts with that name.
