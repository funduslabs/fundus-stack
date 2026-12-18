Feature: Get a permission
  Every member reads a permission of the catalogue.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @operation:getPermission:200
  Scenario: A member reads a permission
    When "bob" sends GET "/api/platform/v1/organization/permissions/platform.manage_users?include=product" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Manage users"
    And the response value "/data/relationships/assignees/links/related" is "/api/platform/v1/organization/permissions/platform.manage_users/relationships/assignees"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getPermission:404
  Scenario: An unknown permission is not found
    When "bob" sends GET "/api/platform/v1/organization/permissions/platform.fly" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getPermission:401
  Scenario: Without a session nothing is read
    When I send GET "/api/platform/v1/organization/permissions/platform.manage_users" to tenant "acme"
    Then the response status is 401

  @operation:getPermission:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/permissions/platform.manage_users" to tenant "acme"
    Then the response status is 429
