Feature: The gateway exchanges a session or token for a JWT and drops it when revoked
  On an operation of the platform that is not one of its authorisation server,
  `service-gateway` sends a platform JWT instead of the session cookie or the
  service account's access token, which it gets from the platform and caches
  in Valkey for less than the 60 seconds the JWT is valid. Revoking the
  session or token deletes the cached JWT, so the next request is refused: at
  once, not after the JWT ends. A deactivated user is refused at once too.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  Scenario: The JWT of a session is cached for less than it is valid
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the answer contains no JWT
    And the gateway caches a platform JWT of "bob" for his session in "acme"

  Scenario: A session an admin revokes is refused at once
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    When "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/sessions" to tenant "acme"
    Then the response status is 204
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: A session that is signed out is refused at once
    Given "bobPhone" has a copy of the cookies of "bob"
    When "bobPhone" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    When "bob" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 204
    When "bobPhone" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401

  Scenario: A deactivated user is refused at once, at the platform and at a product
    Given the product "notes" is enabled for the organization "acme"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 200
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    Then the response status is 200
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "bob" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 401

  Scenario: The access token of a revoked client secret is refused at once
    Given the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 204
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  Scenario: A client gets no JWT by asking the gateway for the exchange
    Given the request header "X-Fundus-Lookup" is "exchange"
    And the request header "X-Fundus-Admission" is "1"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the answer contains no JWT

  Scenario: The exchange without the header of the gateway is no lookup
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "exchange"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @replica
  Scenario: A platform that is not behind a gateway exchanges nothing
    Given the requests of the scenario go to a replica of the service that is not behind a gateway
    And the request header "X-Fundus-Lookup" is "exchange"
    And the request header "X-Fundus-Admission" is "1"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"
