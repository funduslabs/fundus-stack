Feature: Create a tenant
  `POST /tenants` creates a tenant on the operator address with an operator
  session and mails the owner invitation. The slug is the subdomain of the
  tenant's origin and unique. An address the installation reserves for its own
  hosts (`platform.reservedHosts`) is refused. A demo is a tenant with an end
  date: the mark `isDemo` and `expiresAt` are only accepted together. The tenant is served at its address as soon as
  the answer comes, however busy the outbox dispatcher is.

  Background:
    Given "olga" is signed in as an operator

  @smoke @operation:createTenant:201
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
            "settings": { "serviceAccounts": { "onOwnerDeactivated": "suspend" }, "security": { "isMfaRequired": false, "isSsoEnforced": false, "isJustInTimeProvisioningEnabled": false } }
          }
        }
      }
      """
    And "peter" receives a mail with the subject "Einladung zu Initech"
    And the mail is written in "de"
    And the mail contains "Einladung annehmen: http://initech-{scenario}.platform.test:{servicePort}/invitations/accept#token="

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

  @operation:createTenant:409 @operation:listTenants:200
  Scenario Outline: An address the installation reserves for its own hosts is refused and no tenant is created
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Reserved", "slug": "<slug>", <host> "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 409
    And the response is the error "host_reserved"
    And the error source pointer is "/data/attributes/host"
    And the response matches the documented schema
    When "olga" sends GET "/api/platform/v1/tenants?filter[slug]=<slug>"
    Then the response status is 200
    And the response value "/data" is "[]"

    Examples:
      | slug              | host                                       |
      | mailpit           |                                            |
      | www-{scenario}    | "host": "www.platform.test:{servicePort}", |
      | status-{scenario} | "host": "status.reserved.test:1234",       |

  @operation:createTenant:201
  Scenario: A reserved label is reserved only under the base domain
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Smoke", "slug": "smoke-{scenario}", "host": "smoke.acme-{scenario}.example:{servicePort}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response value "/data/attributes/host" is "smoke.acme-{scenario}.example:{servicePort}"

  @operation:createTenant:409
  Scenario: A new tenant cannot enforce single sign-on, for it has no identity provider yet
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test", "settings": { "security": { "isSsoEnforced": true } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 409
    And the response is the error "identity_provider_required"
    And the error source pointer is "/data/attributes/settings/security/isSsoEnforced"
    And the response matches the documented schema

  @operation:createTenant:201
  Scenario: A new tenant may provision users just in time
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test", "settings": { "security": { "isJustInTimeProvisioningEnabled": true } } } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response value "/data/attributes/settings/security/isJustInTimeProvisioningEnabled" is "true"
    And the response value "/data/attributes/settings/security/isSsoEnforced" is "false"

  @operation:createTenant:201 @operation:getTenant:200
  Scenario: An operator creates a demo, a tenant with an end date
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test", "isDemo": true, "expiresAt": "2099-01-15T10:00:00.000Z" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/attributes/isDemo" is "true"
    And the response value "/data/attributes/expiresAt" is "2099-01-15T10:00:00.000Z"
    And I remember the response value "/data/id" as "demo"
    When "olga" sends GET "/api/platform/v1/tenants/{demo}"
    Then the response status is 200
    And the response value "/data/attributes/isDemo" is "true"
    And the response value "/data/attributes/expiresAt" is "2099-01-15T10:00:00.000Z"

  @event:platform.tenant.created
  Scenario: The internal subscribers learn whether a new tenant is a demo and when it ends
    Given a tenant "acme"
    And a demo "beta" that ends at "2099-01-15T10:00:00.000Z"
    Then the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.created" whose "/tenantId" is "{beta.id}"
    And the internal subscriber delivery value "/data/isDemo" is "true"
    And the internal subscriber delivery value "/data/expiresAt" is "2099-01-15T10:00:00.000Z"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.created" whose "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/data/isDemo" is "false"

  @operation:createTenant:201
  Scenario: A tenant created without the mark is no demo
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 201
    And the response value "/data/attributes/isDemo" is "false"
    And the response has no value "/data/attributes/expiresAt"

  @operation:createTenant:422 @operation:listTenants:200
  Scenario Outline: The mark and an end date in the future belong together, and no tenant is created otherwise
    Given the request body is:
      """
      { "data": { "type": "tenants", "attributes": { "name": "Initech", "slug": "initech-{scenario}", "ownerEmail": "peter.{scenario}@mail.test", <demo> } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/expiresAt"
    And the response matches the documented schema
    When "olga" sends GET "/api/platform/v1/tenants?filter[slug]=initech-{scenario}"
    Then the response status is 200
    And the response value "/data" is "[]"

    Examples:
      | demo                                                      |
      | "isDemo": true                                            |
      | "isDemo": true, "expiresAt": "2020-01-15T10:00:00.000Z"   |
      | "isDemo": false, "expiresAt": "2099-01-15T10:00:00.000Z"  |
      | "expiresAt": "2099-01-15T10:00:00.000Z"                   |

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
