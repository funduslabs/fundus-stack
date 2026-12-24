@replica
Feature: A demo is handed over in two phases
  `closing` ends every session, token and credential and deletes the
  relationship of the filler before the platform answers, so nobody acts in
  the demo any more. 30 seconds later, when every JWT from before has expired,
  `handed_over` takes the administration from the invented people and creates
  the owner. The phases go only forward.

  Background:
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"

  @event:platform.tenant.updated
  Scenario: The prospect gets the demo alone, and everything the filling could use has ended before
    # What the service can create for itself while it acts as the owner: an account with the role and a secret.
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "robot" }, "relationships": { "owner": { "data": { "type": "users", "id": "{ida.id}" } } } } }
      """
    When a service sends POST "/api/platform/v1/organization/service-accounts" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "robot.id"
    Given the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/roles?filter[builtIn]=owner" to the internal address
    Then the response status is 200
    And I remember the response value "/data/0/id" as "ownerRole"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": [ { "type": "roles", "id": "{ownerRole}" } ] }
      """
    When a service sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/relationships/roles" to the internal address
    Then the response status is 204
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "robot" } } }
      """
    When a service sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to the internal address
    Then the response status is 201
    And I remember the response value "/meta/credential" as "robot.secret"
    Given the service account "robot" of "acme" got an access token for "platform" as "robot"
    When "robot" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200
    # Every JWT of the demo is short, not only those of the service.
    Given I remember the gateway's JWT for the access token of "robot" in "acme" as "robotJwt"
    Then the JWT "robotJwt" is valid for 15 seconds
    When "robot" opens the event stream of tenant "acme"
    Then the event stream of "robot" is open
    # The hand-over needs the end of the filling first.
    When the service for demos hands "acme" over to "paula"
    Then the response status is 409
    And the response is the error "conflict"
    # The last JWT, issued right before the end of the filling.
    Given the service for demos acts as "ida" in "acme"
    When the service for demos changes "acme" to '{ "phase": "closing" }'
    Then the response status is 200
    And the response value "/data/attributes/phase" is "closing"
    And the response has the value "/data/attributes/handOverAllowedAt"
    And the event stream of "robot" ends
    # Nobody acts while the demo is closing: no JWT that is still valid, no token and no new one.
    Given the request header "Authorization" is "Bearer {robotJwt}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 401
    Given the request header "Authorization" is "Bearer {ida.token}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When the service for demos asks for a JWT of "ida" in "acme" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When the service for demos hands "acme" over to "paula"
    Then the response status is 409
    And the error source pointer is "/data/attributes/phase"
    When the service for demos changes "acme" to '{ "phase": "filling" }'
    Then the response status is 409
    Given the filling of "acme" ended long enough ago to hand it over
    # The last JWT has expired before the prospect exists.
    And the request header "Authorization" is "Bearer {ida.token}"
    When a service sends GET "/api/platform/v1/organization" to the internal address
    Then the response status is 401
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/phase" is "handed_over"
    And the response has no value "/data/relationships"
    And the response does not contain "{paula.email}"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/phase" is "handed_over"
    And no mail was sent to "{paula.email}"
    # The credentials stay ended.
    When "robot" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    # The prospect signs in with an email code and is the only owner.
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/data/id" as "paula.id"
    And the organization "acme" lists the relationship "tenant:{acme.id}#owner@user:{paula.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#owner@user:{ida.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#owner@service_account:{robot.id}"
    And the organization "acme" lists no relationship "tenant:{acme.id}#filler@service_account:demo"
    When "paula" sends GET "/api/platform/v1/organization/users/{ida.id}" to tenant "acme"
    Then the response status is 200
    # Nobody can sign in as an invented person, and the service acts in nobody's name.
    When I started a sign-in of "ida" to tenant "acme"
    Then no mail was sent to "{ida.email}"
    When the service for demos asks for a JWT of "ida" in "acme" for "platform"
    Then the response status is 400
    When the service for demos asks for a JWT of "paula" in "acme" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    # No way back, and no second hand-over.
    When the service for demos changes "acme" to '{ "phase": "filling" }'
    Then the response status is 409
    When the service for demos changes "acme" to '{ "phase": "closing" }'
    Then the response status is 409
    When the service for demos hands "acme" over to "mallory"
    Then the response status is 409
    When "paula" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response does not contain "mallory"

  Scenario: Only an active demo is handed over
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos changes "acme" to '{ "status": "suspended" }'
    Then the response status is 200
    When the service for demos hands "acme" over to "paula"
    Then the response status is 409
    And the error source pointer is "/data/attributes/phase"
    When the service for demos changes "acme" to '{ "status": "active" }'
    Then the response status is 200
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200

  Scenario: An identity provider the owner adds later signs in no invented person either
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    And the service for demos hands "acme" over to "paula"
    And the response status is 200
    And "paula" signs in to "acme" again
    And "paula" added the test identity provider "Invented" to "acme" for the email domain "example.com"
    And "paula" added the test identity provider "Real" to "acme" for the email domain "mail.test"
    And I start a single sign-on with "Invented" to tenant "acme"
    When I come back from the identity provider as "sso-ida" with the claims:
      | email          | {ida.email} |
      | email_verified | true        |
    Then the response status is 302
    And the redirect parameter "error" is "sso_failed"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    # The same way works for a real person.
    Given I start a single sign-on with "Real" to tenant "acme"
    When I come back from the identity provider as "sso-paula" with the claims:
      | email          | {paula.email} |
      | email_verified | true          |
    Then the response status is 302
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/email" is "{paula.email}"
