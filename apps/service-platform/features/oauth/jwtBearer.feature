Feature: JWT of a service for a user outside a request
  A service that works for a user outside a request, a scheduled job say,
  gets a JWT for that user with the `jwt-bearer` grant (RFC 7523, policy
  § 9.7 (2)). It authenticates as its own service account with
  `private_key_jwt` and presents an assertion it signed for the user. The
  platform issues the JWT only while SpiceDB holds the user's delegation to
  the service for the requested receiver: `sub` is the user, `act` the
  service. Without a delegation, after its revocation or expiry, for a
  deactivated user and for a user of another tenant the answer is
  `invalid_grant`. The test service `wiki` holds a key; `notes` only a secret.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "wiki" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "acme"
    And I remember a client assertion of the service "wiki" for tenant "acme" as "client"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"

  Scenario: With a delegation the called service sees the user in sub and the caller in act
    Given "alice" delegates to the service "wiki" for "platform,notes" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=notes&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/expires_in" is "60"
    And the access token header "typ" is "at+jwt"
    And the access token claim "aud" is "notes"
    And the access token claim "sub" is "{alice.id}"
    And the access token claim "act" is "{\"sub\":\"wiki\"}"
    And the access token claim "client_id" is "wiki"
    And the access token claim "tenantId" is "{acme.id}"
    And the response matches the documented schema

  Scenario: The platform takes the JWT as the user, with the service acting
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "delegated"
    And "wiki-for-alice" uses the bearer token "{delegated}"
    When "wiki-for-alice" sends GET "/api/platform/v1/organization/users/{alice.id}" to tenant "acme"
    Then the response status is 200

  Scenario Outline: Without a delegation for the call the answer is invalid_grant (<case>)
    Given "alice" delegates to the service "wiki" for "<receivers>" in "acme"
    And the organization "acme" has the member "bob"
    And I remember a jwt-bearer assertion of the service "wiki" for "<user>" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=<audience>&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    And the response matches the documented schema

    Examples:
      | case                                 | user  | receivers | audience |
      | a user who delegates nothing         | bob   | platform  | platform |
      | a receiver the delegation leaves out | alice | platform  | notes    |

  Scenario: There is no JWT of a user for the secret provider
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=secret-provider&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    And the response matches the documented schema

  Scenario: Revoking a delegation stops new JWTs at once
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And the response status is 200
    And "alice" sends DELETE "/api/platform/v1/auth/delegations/{alice.delegation}" to tenant "acme"
    And the response status is 204
    And I remember a client assertion of the service "wiki" for tenant "acme" as "client"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario: A delegation ends by itself when it expires
    Given "alice" signs in to "acme" again
    And I remember the time in 2 seconds as "soon"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "delegations", "attributes": { "service": "wiki", "receivers": ["platform"], "expiresAt": "{soon}" } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/delegations" to tenant "acme"
    And the response status is 201
    And 3 seconds pass
    And I remember a client assertion of the service "wiki" for tenant "acme" as "client"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario: For a deactivated user the answer is invalid_grant
    Given the organization "acme" has the member "bob"
    And "bob" delegates to the service "wiki" for "platform" in "acme"
    And the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    And the response status is 200
    And I remember a client assertion of the service "wiki" for tenant "acme" as "client"
    And I remember a jwt-bearer assertion of the service "wiki" for "bob" in "acme" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario: For a user of another tenant the answer is invalid_grant
    Given an organization "globex" with the owner "gina"
    And the product "wiki" is enabled for the organization "globex"
    And "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "gina" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    Given I remember a client assertion of the service "wiki" for tenant "globex" as "client"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "globex" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "globex"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario: A client with client_secret_basic cannot use the grant
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"
    And the response matches the documented schema

  Scenario: An application cannot use the grant
    Given the application "robot" is registered in "acme" with "client_secret_basic"
    And "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request header "Authorization" is "Basic {robot.basic}"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"

  Scenario: An assertion is used once
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And the response status is 200
    And I remember a client assertion of the service "wiki" for tenant "acme" as "client"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario Outline: An assertion that is not valid is refused (<case>)
    Given "alice" delegates to the service "wiki" for "platform" in "acme"
    And I remember a jwt-bearer assertion of the service "wiki" for "alice" in "acme" with the <claim> "<value>" as "assertion"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion={assertion}&audience=platform&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={client}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

    Examples:
      | case                      | claim    | value                                |
      | issued by another service | issuer   | notes                                |
      | meant for another server  | audience | https://elsewhere.test/              |
      | valid for too long        | lifetime | 600                                  |
      | expired                   | lifetime | -30                                  |
      | naming another tenant     | tenantId | 01900000-0001-7756-8e6b-6e6f776e0000 |
      | naming no user            | subject  | wiki                                 |
