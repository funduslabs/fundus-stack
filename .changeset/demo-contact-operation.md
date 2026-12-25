---
"@fundusstack/service-platform": minor
"@fundusstack/platform-sdk": minor
---

`POST /api/platform/v1/organization/demo-contact-requests` reports that somebody opened "Talk to us" in place of a feature that is off
in a demo. It becomes the event `platform.demo.contact_requested` with the feature and without the user. It is off unless the installation sets `platform.demos.shouldReportContact`; `isContactReported` of the
demo mode says so.
