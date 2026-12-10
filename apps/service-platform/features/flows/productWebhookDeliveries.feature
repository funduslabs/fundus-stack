Feature: Deliver platform events to products
  The platform delivers its events to the webhook subscribers each product
  lists in `fundus.config.yaml` (`products[].webhooks`): signed Standard
  Webhooks posted to the product's origin, at least once, with retries and
  the event id as `webhook-id`. A product gets the events of tenants that
  hold its license, as long as it may keep their data, and the `license.*`
  events of its own license only. The test product `wiki` subscribes to
  `user.deleted` and `license.*`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: A licensed product receives a signed user.deleted
    Given the organization "acme" has a license for "wiki"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives a signed delivery of "user.deleted" whose "/data/userId" is "{bob.id}"
    And the product delivery value "/tenantId" is "{acme.id}"
    And the product delivery header "webhook-id" is the event id

  Scenario: An expired license tells its product that the data may be purged, and then no more events
    Given the organization "acme" has a license for "wiki"
    And "olga" is signed in as an operator
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}/licenses/{wiki.license}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "licenses", "id": "{wiki.license}", "attributes": { "status": "cancelled" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}/licenses/{wiki.license}"
    Then the response status is 200
    And the product "wiki" receives a signed delivery of "license.expired" whose "/data/licenseId" is "{wiki.license}"
    And the product "wiki" receives a signed delivery of "license.data_purge_due" whose "/data/licenseId" is "{wiki.license}"
    # The test configuration keeps no data after expiry (licensing.dataRetentionDays: 0).
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "bobEtag"
    And the request header "If-Match" is "{bobEtag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives no delivery of "user.deleted" for tenant "acme"

  Scenario: A failed delivery is delivered again with the same webhook-id
    Given the organization "acme" has a license for "wiki"
    And the product "wiki" receives a signed delivery of "license.activated" whose "/data/licenseId" is "{wiki.license}"
    And the product "wiki" fails the next platform event delivery
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives 2 deliveries of "user.deleted" with the same webhook-id
    And the product "wiki" receives a signed delivery of "user.deleted" whose "/data/userId" is "{bob.id}"
    And the product "wiki" receives exactly 2 deliveries of "user.deleted"

  Scenario: A delivery that keeps failing ends after the last attempt
    # The test configuration allows 3 attempts (webhooks.maxAttempts).
    Given the organization "acme" has a license for "wiki"
    And the product "wiki" receives a signed delivery of "license.activated" whose "/data/licenseId" is "{wiki.license}"
    And the product "wiki" fails the next 5 platform event deliveries
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives 3 deliveries of "user.deleted" with the same webhook-id
    And the product "wiki" receives exactly 3 deliveries of "user.deleted"

  Scenario: A tenant without the product's license sends it nothing
    Given an organization "globex" with the owner "carol"
    And the organization "globex" has the member "dave"
    And the organization "globex" has a license for "wiki"
    And the organization "acme" has a license for "notes"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And "carol" sends GET "/api/platform/v1/organization/users/{dave.id}" to tenant "globex"
    And I remember the response header "ETag" as "globexEtag"
    And the request header "If-Match" is "{globexEtag}"
    When "carol" sends DELETE "/api/platform/v1/organization/users/{dave.id}" to tenant "globex"
    Then the response status is 204
    And the product "wiki" receives a signed delivery of "user.deleted" whose "/data/userId" is "{dave.id}"
    And the product "wiki" receives no delivery of "user.deleted" for tenant "acme"
    And the product "wiki" receives no delivery of "license.activated" for tenant "acme"
