Feature: The gateway exchanges a session or token for a JWT and drops it when revoked
  On an operation of the platform that is not one of its authorisation server,
  `service-gateway` sends a platform JWT instead of the session cookie or the
  service account's access token, which it gets by token exchange at the
  token endpoint (policy § 9.2 (6)), authenticated by its client certificate
  alone, and caches in Valkey for less than the 60 seconds the JWT is valid. Revoking the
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
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 204
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  Scenario: A client gets no JWT by asking the gateway for the exchange
    Given the request header "X-Fundus-Lookup" is "exchange"
    And the request header "X-Fundus-Admission" is "1"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
    And the answer contains no JWT

  Scenario: The platform offers no exchange by lookup
    Given the requests of the scenario go to the platform behind the gateway
    And the request header "X-Fundus-Lookup" is "exchange"
    When "bob" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  Scenario: The gateway gets the JWT of the platform for a session by token exchange
    Given I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/issued_token_type" is "urn:ietf:params:oauth:token-type:access_token"
    And the response value "/expires_in" is "60"
    And the access token header "typ" is "at+jwt"
    And the access token claim "aud" is "platform"
    And the access token claim "sub" is "{bob.id}"
    And the access token claim "tenantId" is "{acme.id}"
    And the access token claim "client_id" is "platform"
    And the access token has no claim "act"
    And the response matches the documented schema

  Scenario: The gateway gets the JWT of an enabled product for the token of a service account
    Given the product "notes" is enabled for the organization "acme"
    And the organization "acme" has the service account "robot" with the permissions "notes.use"
    And the service account "robot" of "acme" got an access token for "notes" as "robotToken"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={robotToken.token}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=notes
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "aud" is "notes"
    And the access token claim "sub" is "{robot.id}"
    And the access token claim "client_id" is "{robot.id}"
    And the access token claim "tenantId" is "{acme.id}"

  Scenario Outline: The gateway gets no JWT for a credential that authenticates nobody here
    Given I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token=<token>&subject_token_type=<type>&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response value "/error" is "invalid_grant"

    Examples:
      | token        | type                                          |
      | {session}    | urn:ietf:params:oauth:token-type:access_token |
      | unknown      | urn:fundus:params:oauth:token-type:session_id |
      | fcat_unknown | urn:ietf:params:oauth:token-type:access_token |

  Scenario: The gateway gets no JWT for a session of another tenant
    Given an organization "globex" with the owner "gina"
    And I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "globex"
    Then the response status is 400
    And the response value "/error" is "invalid_grant"

  Scenario: The gateway gets no JWT for a product the tenant has not enabled
    Given I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response value "/error" is "invalid_target"

  Scenario Outline: Only the certificate of the gateway authenticates the gateway
    Given I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway with "<certificate>"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is <status>
    And the answer contains no JWT

    Examples:
      | certificate                        | status |
      | the certificate of the platform    | 401    |
      | no certificate                     | 403    |
      | a certificate of another authority | 403    |

  Scenario: The gateway authenticates with its certificate alone, not with a secret
    Given I remember the session of "bob" in "acme" as "session"
    And the requests of the scenario go to the platform behind the gateway
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic c2VydmljZS1nYXRld2F5OnNlY3JldA=="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&client_id=service-gateway&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response value "/error" is "invalid_client"

  Scenario: A service gets no JWT for a session ID
    Given the product "notes" is enabled for the organization "acme"
    And I remember the session of "bob" in "acme" as "session"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={session}&subject_token_type=urn:fundus:params:oauth:token-type:session_id&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response value "/error" is "invalid_grant"
