---
"@fundusstack/service-platform": patch
---

A deployment that raises the platform and its products to a new minor version turns the products off for seconds instead of about a minute. A replica that still met a product's old version read its manifest again only after `durations.manifestRefresh`; until then every call to the product answered `503` `product_unavailable`, also long after the deployment. It now reads the manifest of a product that does not fit again after 1 second, then after twice as long each time, at most every 10 seconds. A product that does not fit is still off at once and stays off, with the reason in `statusReason`.
