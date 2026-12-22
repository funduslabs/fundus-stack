Feature: Get a role
  Admins with `platform.view_access` read one role with its permissions;
  `owner` contains every permission of the catalogue.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And I remember the owner role of "acme" as "ownerRole"

  @operation:getRole:200
  Scenario: An owner reads the owner role with its permissions
    When "alice" sends GET "/api/platform/v1/organization/roles/{ownerRole}?include=permissions" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/builtIn" is "owner"
    And the response value "/data/relationships/permissions/data/11/id" is "platform.manage_modules"
    And the response value "/included/0/attributes/namespace" is "platform"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getRole:403
  Scenario: A member without platform.view_access gets forbidden
    When "bob" sends GET "/api/platform/v1/organization/roles/{ownerRole}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getRole:404
  Scenario: An unknown role is not found
    When "alice" sends GET "/api/platform/v1/organization/roles/01900000-0002-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  @operation:getRole:401
  Scenario: Without a session no role is read
    When I send GET "/api/platform/v1/organization/roles/{ownerRole}" to tenant "acme"
    Then the response status is 401

  @operation:getRole:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/roles/{ownerRole}" to tenant "acme"
    Then the response status is 429
