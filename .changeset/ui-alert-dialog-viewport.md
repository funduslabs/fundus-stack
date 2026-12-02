---
"@funduslabs/ui": patch
---

`AlertDialogContent` stays within the viewport and scrolls when its content is taller, like `DialogContent`, so its actions stay reachable at narrow widths and high zoom (WCAG 2.2 Reflow).
