Feature: Get a pending authorization for the consent screen
  The consent screen reads what the authorization request asks for. Only
  the browser session that made the request reads it.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the application "Claude" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20email&nonce=n&resource=http://{acme.host}/api/notes/mcp" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"

  @operation:getAuthorization:200
  Scenario: The consent screen reads the application, product and claims
    When "alice" sends GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/status" is "pending"
    And the response value "/data/attributes/clientName" is "Claude"
    And the response value "/data/attributes/redirectUri" is "http://127.0.0.1:7777/callback"
    And the response value "/data/attributes/product" is "notes"
    And the response value "/data/attributes/productName" is "Notes"
    And the response value "/data/attributes/claims" is "[\"openid\",\"email\"]"
    And the response value "/data/relationships/application/data/id" is "{Claude.clientId}"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getAuthorization:404
  Scenario: Another session of the same user does not find it
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @replica
  @operation:getAuthorization:404
  Scenario: An expired authorization is not found
    Given the service runs with the setting "platform.durations.authorizationRequest" set to "5s"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20email&nonce=n&resource=http://{acme.host}/api/notes/mcp" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    When 6 seconds pass
    And "alice" sends GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response status is 404

  @operation:getAuthorization:401
  Scenario: Without a session
    When I send GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response status is 401

  @operation:getAuthorization:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response status is 429
