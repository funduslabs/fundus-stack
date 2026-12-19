Feature: Create a tenant
  `POST /tenants` creates a tenant on the operator address with an operator
  session and mails the owner invitation. The slug is the subdomain of the
  tenant's origin and unique. The tenant is served at its address as soon as
  the answer comes, however busy the outbox dispatcher is.

  Background:
    Given "olga" is signed in as an operator

  @operation:createTenant:201
  Scenario: An operator creates a tenant and its owner is invited
    Given the request body is:
      """
      {
        "data": {
          "type": "tenants",
          "attributes": {
            "name": "Initech",
            "slug": "initech-{scenario}",
            "ownerEmail": "peter.{scenario}@mail.test",
            "defaultLocale": "de"
          }
        }
      }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response matches the documented schema
    And the response has the header "ETag"
    And the response body contains:
      """
      {
        "data": {
          "type": "tenants",
          "attributes": {
            "name": "Initech",
            "slug": "initech-{scenario}",
            "host": "initech-{scenario}.platform.test:{servicePort}",
            "status": "active",
            "defaultLocale": "de",
            "settings": { "serviceAccounts": { "onOwnerDeactivated": "suspend" }, "security": { "isMfaRequired": false } }
          }
        }
      }
      """
    And "peter" receives a mail with the subject "You are invited to Initech"
    And the mail contains "https://initech-{scenario}.platform.test:{servicePort}/invitations/accept#token="
    And I remember the response value "/data/id" as "initechId"
    And the outbox of tenant "{initechId}" holds 1 "platform.tenant.created" event by the operator "{olga.email}" with a time
    And the outbox of tenant "{initechId}" holds 1 "platform.tenant.ready" event by the system with a time

  @operation:createTenant:201
  Scenario: A new tenant is served at its address at once, however busy the outbox dispatcher is
    Given another replica claims every outbox message the moment it is committed and stays busy
    And an organization "acme" with the owner "alice"
    When "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the response value "/data/attributes/status" is "active"

  @operation:createTenant:201 @operation:createTenant:409
  Scenario: A slug that is taken is a conflict
    Given a tenant "acme"
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Acme 2", "slug": "{acme.slug}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 409
    And the response is the error "slug_taken"
    And the error source pointer is "/data/attributes/slug"
    And the response matches the documented schema

  @operation:createTenant:400
  Scenario: A slug that is no subdomain label is rejected
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Bad", "slug": "Not A Slug", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 400
    And the response is the error "invalid_request"
    And the response matches the documented schema

  @operation:createTenant:201 @operation:createTenant:422
  Scenario: An Idempotency-Key used for another tenant is refused
    Given the request header "Idempotency-Key" is "tenant-{scenario}"
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "One", "slug": "one-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    And "olga" sends POST "/api/platform/v1/tenants"
    And the request header "Idempotency-Key" is "tenant-{scenario}"
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Two", "slug": "two-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 422
    And the response is the error "idempotency_key_reused"
    And the response matches the documented schema

  @operation:createTenant:401
  Scenario: Creating a tenant needs an operator session
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Nope", "slug": "nope-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When I send POST "/api/platform/v1/tenants"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:createTenant:403
  Scenario: Creating a tenant needs the permission operator
    Given "otto" is signed in as an operator who does not hold the permission operator
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Nope", "slug": "nope-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "otto" sends POST "/api/platform/v1/tenants"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createTenant:429
  Scenario: Requests per client are limited
    Given "olga" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Nope", "slug": "nope-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 429
    And the response matches the documented schema

  @operation:createTenant:201
  @event:platform.tenant.ready
  Scenario: The outbox ends the setup of a tenant that the request left setting up
    Given a tenant "acme"
    And the setup of the tenant "acme" did not finish
    And the outbox of tenant "acme" gets the event that created it again
    When the outbox of tenant "acme" is worked off
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    Then the response value "/data/attributes/status" is "active"
    And the outbox of tenant "acme" holds 2 "platform.tenant.ready" events by the system with a time
