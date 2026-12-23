Feature: Create a service account
  Admins with `platform.manage_service_accounts` create service accounts
  for automations, each with an owner who is an active user and an
  optional expiry. A new account holds no permission until it is given
  roles or permissions.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:createServiceAccount:201
  @event:platform.service_account.created
  Scenario: An owner creates a service account owned by a member
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account.created"
    And I remember the time in 3600 seconds as "inAnHour"
    And the request body is:
      """
      { "data": { "type": "service-accounts",
        "attributes": { "name": "ci", "description": "Builds and deploys", "expiresAt": "{inAnHour}" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 201
    And the response has the header "ETag"
    And the response value "/data/attributes/name" is "ci"
    And the response value "/data/attributes/status" is "active"
    And the response value "/data/relationships/owner/data/id" is "{bob.id}"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "ci"
    And the webhook receiver receives a delivery of "platform.service_account.created" whose "/data/serviceAccountId" is "{ci}"
    And the organization "acme" lists the relationship "tenant:{acme.id}#member@service_account:{ci}"
    And the organization "acme" lists the relationship "service_account:{ci}#tenant@tenant:{acme.id}"

  @operation:createServiceAccount:201
  Scenario: A new service account holds no permission
    Given the organization "acme" has the service account "robot"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  @operation:createServiceAccount:201 @operation:createServiceAccount:409
  Scenario: A name is used once in an organization
    Given the organization "acme" has the service account "robot"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "robot" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{alice.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the error source pointer is "/data/attributes/name"
    And the response matches the documented schema

  @operation:createServiceAccount:422
  Scenario: The owner must be an active user of the organization
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "orphan" },
        "relationships": { "owner": { "data": { "type": "users", "id": "01900000-0000-7756-8e6b-6e6f776e0000" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/owner/data"
    And the response matches the documented schema

  @operation:createServiceAccount:422
  Scenario: The expiry must be in the future
    Given I remember the time in -60 seconds as "aMinuteAgo"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "late", "expiresAt": "{aMinuteAgo}" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{alice.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/expiresAt"

  @operation:createServiceAccount:400
  Scenario: A document without an owner is invalid
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "nobody" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createServiceAccount:403
  Scenario: A member without the permission gets forbidden
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "mine" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{bob.id}" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createServiceAccount:401
  Scenario: Without a credential nothing is created
    Given the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "anonymous" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{alice.id}" } } } } }
      """
    When I send POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 401

  @operation:createServiceAccount:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "again" },
        "relationships": { "owner": { "data": { "type": "users", "id": "{alice.id}" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts" to tenant "acme"
    Then the response status is 429
