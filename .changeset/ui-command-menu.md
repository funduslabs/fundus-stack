---
"@funduslabs/ui": minor
---

New `CommandMenu`: a command palette over grouped items (`CommandMenuGroup`, `CommandMenuItem`) that go to a page, open an object or run an action. It filters by every word of the search, ignoring case and diacritics, in the label, description and keywords; a group with `shouldFilter: false` shows server results as they are. While `loading` the footer says it is searching instead of finding nothing, and a status announces both to screen readers. Arrow keys, Home and End move, Enter selects, Escape closes, and an item runs once the menu has closed and given focus back, so a dialog it opens returns focus there. It is flat: a hairline and no shadow. Texts come through `labels` (`CommandMenuLabels`).

New `CommandMenuTrigger`, a header button that looks like a search field and shows the shortcut, `useCommandMenuShortcut`, which toggles the menu on ⌘K or Ctrl+K anywhere on the page, and `commandMenuShortcutKeys`, the keys of the user's platform.

`CommandDialog` takes `contentProps` for its panel, such as `className` or `onCloseAutoFocus`.
