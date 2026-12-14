Feature: Deliver platform events to products
  The platform delivers its events to the webhook subscribers each product
  lists in `fundus.config.yaml` (`products[].webhooks`): signed Standard
  Webhooks posted to the product's origin, at least once, with retries and
  the event id as `webhook-id`. A product gets the events of tenants that
  have it enabled, and the `platform.product.*` events about itself only. The one
  exception is `platform.user.deleted` of the platform, which every installed product
  gets whether or not it is enabled, because it keeps the data of the user.
  The test product `wiki` subscribes to `platform.user.deleted`, `platform.user.deactivated`
  and `platform.product.*`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: An enabled product receives a signed platform.user.deleted
    Given the product "wiki" is enabled for the organization "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the product delivery value "/tenantId" is "{acme.id}"
    And the product delivery header "webhook-id" is the event id

  Scenario: A product that is disabled again still receives platform.user.deleted
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" is not enabled any more for the organization "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the product delivery value "/tenantId" is "{acme.id}"

  Scenario: A product that is not enabled receives platform.user.deleted and no other event, and all of them again once it is enabled
    Given the organization "acme" has the member "carol"
    And the organization "acme" has the member "dave"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    And I remember the response header "ETag" as "carolEtag"
    And the request header "If-Match" is "{carolEtag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{carol.id}"
    And the product "wiki" receives no delivery of "platform.user.deactivated" for tenant "acme"
    Given the product "wiki" is enabled for the organization "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{dave.id}" to tenant "acme"
    And I remember the response header "ETag" as "daveEtag"
    And the request header "If-Match" is "{daveEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{dave.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{dave.id}" to tenant "acme"
    Then the response status is 200
    And the product "wiki" receives a signed delivery of "platform.user.deactivated" whose "/data/userId" is "{dave.id}"

  Scenario: A platform without operators enables every installed product at its start and tells each product about itself only
    Given the service runs without operators
    Then the product "wiki" receives a signed delivery of "platform.product.enabled" whose "/data/productId" is "wiki"
    And the product delivery value "/tenantId" is "{acme.id}"
    When "alice" sends GET "/api/platform/v1/organization/products?filter[enabled]=true" to tenant "acme"
    Then the response lists the resources "bulky,copycat,garbled,legacy,moved,notes,offline,ungated,wiki,wonky" in this order
    And the product "wiki" receives exactly 1 deliveries of "platform.product.enabled"

  Scenario: A failed delivery is delivered again with the same webhook-id
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" fails the next platform event delivery
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives 2 deliveries of "platform.user.deleted" with the same webhook-id
    And the product "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the product "wiki" receives exactly 2 deliveries of "platform.user.deleted"

  Scenario: A delivery that keeps failing ends after the last attempt
    # The test configuration allows 3 attempts (webhooks.maxAttempts).
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" fails the next 5 platform event deliveries
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the product "wiki" receives 3 deliveries of "platform.user.deleted" with the same webhook-id
    And the product "wiki" receives exactly 3 deliveries of "platform.user.deleted"

  Scenario: A tenant that does not have the product enabled sends it platform.user.deleted and no other event
    Given an organization "globex" with the owner "carol"
    And the organization "globex" has the member "dave"
    And the product "wiki" is enabled for the organization "globex"
    And the product "notes" is enabled for the organization "acme"
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And "carol" sends GET "/api/platform/v1/organization/users/{dave.id}" to tenant "globex"
    And I remember the response header "ETag" as "globexEtag"
    And the request header "If-Match" is "{globexEtag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{dave.id}", "attributes": { "status": "deactivated" } } }
      """
    When "carol" sends PATCH "/api/platform/v1/organization/users/{dave.id}" to tenant "globex"
    Then the response status is 200
    And the product "wiki" receives a signed delivery of "platform.user.deactivated" whose "/data/userId" is "{dave.id}"
    And the product "wiki" receives no delivery of "platform.user.deactivated" for tenant "acme"
    And the product "wiki" receives no delivery of "platform.product.enabled" for tenant "acme"
