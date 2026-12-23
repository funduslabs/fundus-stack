Feature: Update a role
  Admins with `platform.manage_access` rename a role or replace its whole
  set of permissions with the current `ETag`; the change applies to every
  assignee at once. Nobody adds or removes a permission they do not hold.
  `owner` cannot be changed; `admin` and `member` keep their names.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the admin "carol"
    And "alice" created the role "Leads" with the permissions "platform.view_access" in "acme"
    And "alice" sends GET "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    And I remember the response header "ETag" as "etag"

  @smoke @operation:updateRole:200
  @event:platform.role.updated
  Scenario: An owner renames a role and replaces its permissions
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.role.updated"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Team admins" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.manage_teams" } ] } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/name" is "Team admins"
    And the response value "/data/relationships/permissions/data" is "[{\"type\":\"permissions\",\"id\":\"platform.manage_teams\"}]"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.role.updated"
    And the delivery value "/data/changed" is "[\"name\",\"permissions\"]"
    And the organization "acme" lists the relationship "role:{Leads.id}#platform_manage_teams@user:*"

  @operation:updateRole:200
  Scenario: Nothing changes when the document repeats the role
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Leads" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 200
    And the response header "ETag" is "{etag}"

  @operation:updateRole:403
  Scenario: A permission the caller does not hold cannot be added
    Given the product "notes" is enabled for the organization "acme"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "notes.use" } ] } } } }
      """
    When "carol" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_not_held"
    And the response matches the documented schema

  @operation:updateRole:409
  Scenario: Built-in roles keep their names
    Given I remember the admin role of "acme" as "adminRole"
    And "alice" sends GET "/api/platform/v1/organization/roles/{adminRole}" to tenant "acme"
    And I remember the response header "ETag" as "adminEtag"
    And the request header "If-Match" is "{adminEtag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{adminRole}", "attributes": { "name": "Administrators" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{adminRole}" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"
    And the response matches the documented schema

  @operation:updateRole:409
  Scenario: The owner role cannot be changed
    Given I remember the owner role of "acme" as "ownerRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{ownerRole}", "attributes": { "description": "Fewer rights" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{ownerRole}" to tenant "acme"
    Then the response status is 409
    And the response is the error "built_in_role"

  @operation:updateRole:200
  Scenario: The member role can change its permissions
    Given I remember the member role of "acme" as "memberRole"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.view_directory" }, { "type": "permissions", "id": "platform.view_access" } ] } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    Then the response status is 200
    When "bob" sends GET "/api/platform/v1/organization/roles" to tenant "acme"
    Then the response lists 4 resources

  @operation:updateRole:409
  Scenario: A name another role has is refused
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Member" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 409
    And the response is the error "role_name_taken"

  @operation:updateRole:412
  Scenario: A stale ETag is refused
    Given the request header "If-Match" is "\"stale\""
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Late" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 412
    And the response is the error "precondition_failed"
    And the response matches the documented schema

  @operation:updateRole:422
  Scenario: The document must name the role of the path
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "01900000-0002-76f7-8468-657200000000", "attributes": { "name": "Other" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/id"
    And the response matches the documented schema

  @operation:updateRole:422
  Scenario: Only permissions of the catalogue can be put into a role
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.fly" } ] } } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/permissions/data/0"

  @operation:updateRole:428
  Scenario: An update needs If-Match
    Given the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Blind" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 428
    And the response is the error "precondition_required"
    And the response matches the documented schema

  @operation:updateRole:403
  Scenario: A member without platform.manage_access gets forbidden
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Mine" } } }
      """
    When "bob" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 403
    And the response matches the documented schema

  @operation:updateRole:401
  Scenario: Without a session no role is changed
    Given the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Mine" } } }
      """
    When I send PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 401

  @operation:updateRole:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{Leads.id}", "attributes": { "name": "Mine" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/roles/{Leads.id}" to tenant "acme"
    Then the response status is 429
