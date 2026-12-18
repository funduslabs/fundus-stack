Feature: Get an application
  Admins with `platform.manage_applications` read one application; for
  anyone else it does not exist.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "Claude" is registered in "acme"

  @operation:getApplication:200
  Scenario: An admin reads an application with its ETag
    When "alice" sends GET "/api/platform/v1/organization/applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 200
    And the response has the header "ETag"
    And the response value "/data/attributes/clientName" is "Claude"
    And the response value "/data/attributes/lastUsedAt" is "null"
    And the response matches the documented schema

  @operation:getApplication:403
  Scenario: A member is refused
    Given the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"

  @operation:getApplication:404
  Scenario: An unknown application
    When "alice" sends GET "/api/platform/v1/organization/applications/01900000-0011-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404

  @operation:getApplication:401
  Scenario: Without a credential
    When I send GET "/api/platform/v1/organization/applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 401

  @operation:getApplication:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/organization/applications/{Claude.clientId}" to tenant "acme"
    Then the response status is 429
