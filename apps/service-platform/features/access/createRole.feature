Feature: Create a role
  Admins with `platform.manage_access` create custom roles: named sets of
  permissions. Nobody puts a permission into a role that they do not hold
  themselves. The role's permissions become relationships in SpiceDB.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"

  @smoke @operation:createRole:201
  @event:platform.role.created
  Scenario: An owner creates a role
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.created"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Team leads", "description": "Run their teams." }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/name" is "Team leads"
    And the response value "/data/attributes/builtIn" is "null"
    And the response value "/data/relationships/permissions/data/0/id" is "platform.manage_teams"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "role"
    And the webhook receiver receives a delivery of "platform.role.created" whose "/data/roleId" is "{role}"
    And the organization "acme" lists the relationship "role:{role}#platform_manage_teams@user:*"
    And the organization "acme" lists the relationship "tenant:{acme.id}#role@role:{role}"

  @operation:createRole:403
  Scenario: A role cannot contain a permission the creator does not hold
    Given the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Buyers" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "notes.use" } ] } } } }
      """
    When "carol" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:createRole:409
  Scenario: Role names are unique in the organization
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Admin" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 409
    And the response is the error "role_name_taken"
    And the error source pointer is "/data/attributes/name"
    And the response matches the documented schema

  @operation:createRole:422
  Scenario: Only permissions of the catalogue can be put into a role
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Pilots" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.fly" } ] } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/relationships/permissions/data/0"
    And the response matches the documented schema

  @operation:createRole:400
  Scenario: A role needs a name
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "description": "Nameless" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createRole:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Mine" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createRole:401
  Scenario: Without a session no role is created
    Given the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Mine" } } }
      """
    When I send POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 401

  @operation:createRole:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Mine" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response status is 429
