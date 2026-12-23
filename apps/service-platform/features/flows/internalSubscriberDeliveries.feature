Feature: Deliver platform events to internal subscribers
  The platform delivers its events to the internal subscribers listed in
  `fundus.config.yaml` (`internalSubscribers`): signed Standard Webhooks, at
  least once, with retries and the event id as `webhook-id`. Any service of
  the installation can be one, whether or not it is a product. A subscriber
  gets the events of every tenant whose type matches what it subscribed to,
  and nothing else decides: not the tenant, not whether a product is enabled
  for it. All deliveries are in the one delivery log.
  The test subscriber `wiki` subscribes to `platform.user.deleted`,
  `platform.user.deactivated`, `platform.product.*` and
  `platform.tenant.purge_due`, the test subscriber
  `service-operator`, which is no product, to `platform.user.deactivated`,
  `platform.tenant.*`, the events of the operators' own sessions, sign-ins
  and authenticator apps and `platform.operator.access_reset`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke
  Scenario: An internal subscriber receives a signed platform.user.deleted
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the internal subscriber "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the internal subscriber delivery header "webhook-id" is the event id

  Scenario: A service that is no product receives platform.user.deactivated of two tenants
    Given an organization "globex" with the owner "carol"
    And the organization "globex" has the member "dave"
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
    And the internal subscriber "service-operator" receives a signed delivery of "platform.user.deactivated" whose "/data/userId" is "{bob.id}"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.user.deactivated" whose "/data/userId" is "{dave.id}"
    And the internal subscriber delivery value "/tenantId" is "{globex.id}"

  @event:platform.user.deleted
  Scenario: An internal subscriber receives only the event types it subscribed to
    Given "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the internal subscriber "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the internal subscriber "service-operator" receives no delivery of "platform.user.deleted" for tenant "acme"

  @event:platform.user.deactivated
  Scenario: An internal subscriber receives the events of a product that is not enabled for the tenant
    Given the organization "acme" has the member "carol"
    And "alice" sends GET "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{carol.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{carol.id}" to tenant "acme"
    Then the response status is 200
    And the internal subscriber "wiki" receives a signed delivery of "platform.user.deactivated" whose "/data/userId" is "{carol.id}"

  @replica
  @event:platform.product.enabled
  Scenario: A platform without operators enables every installed product at its start and tells the subscribers
    Given a fresh installation
    And the self-hosted installation starts with the setup section:
      | address      | initech-{scenario}.platform.test:{servicePort} |
      | organisation | Initech                                        |
      | owner        | peter                                          |
    And the setup section created the tenant "initech" named "Initech" at the address "initech-{scenario}.platform.test:{servicePort}"
    And "peter" accepts the invitation of the installation to "initech"
    Then the internal subscriber "wiki" receives a signed delivery of "platform.product.enabled" whose "/data/productId" is "wiki"
    And the internal subscriber delivery value "/tenantId" is "{initech.id}"
    And the internal subscriber "wiki" receives a signed delivery of "platform.product.enabled" whose "/data/productId" is "notes"

  @event:platform.tenant.created @event:platform.tenant.ready
  Scenario: An internal subscriber learns that a new tenant was created, with its name and address, and is ready
    Then the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.created" whose "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/actor/type" is "operator"
    And the internal subscriber delivery value "/data/name" is "acme"
    And the internal subscriber delivery value "/data/host" is "{acme.host}"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.ready" whose "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/actor/type" is "system"

  Scenario: A failed delivery is delivered again with the same webhook-id
    Given the internal subscriber "wiki" fails the next platform event delivery
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the internal subscriber "wiki" receives 2 deliveries of "platform.user.deleted" with the same webhook-id
    And the internal subscriber "wiki" receives a signed delivery of "platform.user.deleted" whose "/data/userId" is "{bob.id}"
    And the internal subscriber "wiki" receives exactly 2 deliveries of "platform.user.deleted"

  Scenario: A delivery that keeps failing ends after the last attempt
    # The test configuration allows 3 attempts (webhooks.maxAttempts).
    Given the internal subscriber "wiki" fails the next 5 platform event deliveries
    And "alice" sends GET "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 204
    And the internal subscriber "wiki" receives 3 deliveries of "platform.user.deleted" with the same webhook-id
    And the internal subscriber "wiki" receives exactly 3 deliveries of "platform.user.deleted"
