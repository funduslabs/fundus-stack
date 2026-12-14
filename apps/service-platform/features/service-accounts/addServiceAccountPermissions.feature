Feature: Give permissions to a service account
  Admins with `platform.manage_access` give permissions to service
  accounts directly, additively, and only permissions they hold.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And the organization "acme" has the service account "robot"

  Scenario: An owner gives a service account a permission it uses at once
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.permission.assigned"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.permission.assigned" whose "/data/subjectId" is "{robot.id}"
    And SpiceDB has the relationship "tenant:{acme.id}#assigned_platform_view_directory@service_account:{robot.id}"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response lists 3 resources

  Scenario: A permission the caller does not hold cannot be given
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "carol" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  Scenario: An unknown permission is refused
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.unknown" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/0"
    And the response matches the documented schema

  Scenario: A product permission needs the product to be enabled
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 409
    And the response is the error "product_not_enabled"
    And the response matches the documented schema
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "notes.use" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 204

  Scenario: A member without platform.manage_access gets not found
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "bob" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 404
    And the response matches the documented schema

  Scenario: Without a credential nothing is given
    Given the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When I send POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 401

  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.view_directory" } ] }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/permissions" to tenant "acme"
    Then the response status is 429
