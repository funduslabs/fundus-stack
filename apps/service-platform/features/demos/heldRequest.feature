@replica
Feature: No request from the filling takes effect after the hand-over
  The platform checks the credential of a request when its headers arrive, and
  reads the body afterwards. Whoever fills a demo could hold back the end of a
  request until the demo is handed over. So every request that was
  authenticated in an earlier phase is refused in the transaction that would
  carry it out, whatever it does, and a request that does not arrive in time is
  cut off.

  Scenario: Requests held back across the hand-over are refused, for people, invitations and secrets
    Given the platform has a service for demos and waits "120s" for the end of a request
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/roles?filter[builtIn]=admin" to the internal address
    Then the response status is 200
    And I remember the response value "/data/0/id" as "adminRole"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivo.{scenario}@example.com", "displayName": "Ivo" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{adminRole}" } ] } } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "ivo.id"
    Given the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/secret-folders" to the internal address
    Then the response status is 200
    And I remember the response value "/data/0/id" as "folder"
    # Each is authenticated with a valid JWT, long before it expires.
    Given the service for demos acts as "ivo" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "mallory.{scenario}@mail.test", "displayName": "Mallory" }, "relationships": { "roles": { "data": [ { "type": "roles", "id": "{adminRole}" } ] } } } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address and holds back its end as "user"
    Given the service for demos acts as "ivo" in "acme"
    And the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "mallory.{scenario}@mail.test" } } }
      """
    When a service sends POST "/api/platform/v1/organization/invitations" to the internal address and holds back its end as "invitation"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "LATE", "value": "late" } } }
      """
    When a service sends POST "/api/platform/v1/secret-folders/{folder}/secrets" to the internal address and holds back its end as "secret"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "platform_view_directory" } ] } } }
      """
    When a service sends POST "/api/platform/v1/authz/evaluations" to the internal address and holds back its end as "evaluation"
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    When the rest of the request "user" arrives
    Then the response status is 409
    And the response is the error "conflict"
    When the rest of the request "invitation" arrives
    Then the response status is 409
    And the response is the error "conflict"
    When the rest of the request "secret" arrives
    Then the response status is 409
    And the response is the error "conflict"
    When the rest of the request "evaluation" arrives
    Then the response status is 409
    And the response is the error "conflict"
    And no mail was sent to "mallory.{scenario}@mail.test"
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response does not contain "mallory"
    When "paula" sends GET "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 200
    And the response does not contain "mallory"
    # The invented administrator is none any more.
    When "paula" sends GET "/api/platform/v1/organization/users/{ivo.id}/relationships/roles" to tenant "acme"
    Then the response status is 200
    And the response does not contain "{adminRole}"

  Scenario: A request that does not arrive in time is cut off
    Given the platform has a service for demos and waits "2s" for the end of a request
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "late.{scenario}@example.com", "displayName": "Late" }, "meta": {} } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address and holds back its end as "late"
    Then the platform answers the request "late" 408 "request_timeout"
    # What arrives later has no effect.
    When the rest of the request "late" is sent
    And the service for demos acts as "ida" in "acme"
    And a service sends GET "/api/platform/v1/organization/users" to the internal address
    Then the response status is 200
    And the response does not contain "late.{scenario}@example.com"
