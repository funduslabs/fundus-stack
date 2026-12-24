@replica
Feature: The hand-over leaves nobody but the owner with the administration
  Whoever fills a demo can give administrative permissions of the platform in
  several ways: by a role of its own, directly, through a team and by widening
  the role everybody has. The hand-over takes all of them. What people may do
  in the products stays, since the example data needs it.

  Scenario: A role, a direct permission, a team and the role member lose what administers the platform
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivo.{scenario}@example.com", "displayName": "Ivo" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "ivo.id"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Auditors" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.view_access" }, { "type": "permissions", "id": "notes.use" } ] } } } }
      """
    When a service sends POST "/api/platform/v1/organization/roles" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "auditors"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "roles", "attributes": { "name": "Writers" }, "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "notes.use" } ] } } } }
      """
    When a service sends POST "/api/platform/v1/organization/roles" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "writers"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{auditors}" }, { "type": "roles", "id": "{writers}" } ] }
      """
    When a service sends POST "/api/platform/v1/organization/users/{ivo.id}/relationships/roles" to the internal address
    Then the response status is 204
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "permissions", "id": "platform.manage_teams" }, { "type": "permissions", "id": "notes.use" } ] }
      """
    When a service sends POST "/api/platform/v1/organization/users/{ivo.id}/relationships/permissions" to the internal address
    Then the response status is 204
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Controlling" } } }
      """
    When a service sends POST "/api/platform/v1/organization/teams" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "team"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{auditors}" }, { "type": "roles", "id": "{writers}" } ] }
      """
    When a service sends POST "/api/platform/v1/organization/teams/{team}/relationships/roles" to the internal address
    Then the response status is 204
    Given the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/roles?filter[builtIn]=member" to the internal address
    Then the response status is 200
    And I remember the response value "/data/0/id" as "memberRole"
    Given the service for demos acts as "ida" in "acme"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "roles", "id": "{memberRole}", "relationships": { "permissions": { "data": [ { "type": "permissions", "id": "platform.view_directory" }, { "type": "permissions", "id": "platform.view_access" }, { "type": "permissions", "id": "notes.use" } ] } } } }
      """
    When a service sends PATCH "/api/platform/v1/organization/roles/{memberRole}" to the internal address
    Then the response status is 200
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/users/{ivo.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response does not contain "{auditors}"
    And the response contains "{writers}"
    When "paula" sends GET "/api/platform/v1/organization/users/{ivo.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response does not contain "platform.manage_teams"
    And the response contains "notes.use"
    When "paula" sends GET "/api/platform/v1/organization/teams/{team}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response does not contain "{auditors}"
    And the response contains "{writers}"
    When "paula" sends GET "/api/platform/v1/organization/roles/{memberRole}" to tenant "acme"
    Then the response status is 200
    And the response does not contain "platform.view_access"
    And the response contains "notes.use"
    # What SpiceDB decides by, not only what the platform shows.
    And the organization "acme" lists no relationship "tenant:{acme.id}#assigned_platform_manage_teams@user:{ivo.id}"
    And the organization "acme" lists no relationship "role:{auditors}#assignee@user:{ivo.id}"
    And the organization "acme" lists no relationship "role:{memberRole}#platform_view_access@user:*"
    And the organization "acme" lists the relationship "tenant:{acme.id}#assigned_notes_use@user:{ivo.id}"
