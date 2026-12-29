---
"@fundusstack/module-sdk": minor
---

A module can say what a recording of the screen may show: `createFixedText` marks texts of its translations as readable, `NeverRecord` and `NEVER_RECORDED_PAGE` keep a part or a page out, and everything else is masked. With `hasRecordingMarks: true` in `defineModule`, its pages become recordable. The components mark their own texts and their labels in menus of rows (`IRowAction.label`) take a `ReactNode`. `expectRecordingMarks` of `/playwright` checks a story. The stack trace of `interface_error` now has the column of each frame.
