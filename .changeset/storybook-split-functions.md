---
"@fundusstack/storybook": patch
---

The mock API helpers read MSW frames, story parameters and mock calls without type assertions (07 Code style § 7.7 (5)). `mockApiLoader` now types `parameters.mockApi` as `IMockApiParameter`; Storybook's loader context still fits. Behaviour does not change.
