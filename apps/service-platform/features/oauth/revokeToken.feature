Feature: Revoke an access or refresh token
  RFC 7009 for an authenticated application and only its own tokens: a
  refresh token revokes its grant with every token of it, an access token
  only itself. Unknown or foreign tokens answer the same 200, so tokens
  cannot be probed. Product credentials cannot be revoked.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid email" in "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"

  @smoke @operation:revokeToken:200
  @event:platform.token.revoked
  Scenario: Revoking the refresh token ends the grant
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.revoked"
    And the request body is:
      """
      token={mcp.refreshToken}&token_type_hint=refresh_token&client_id={mcp.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200
    And the response has no body
    And the webhook receiver receives a delivery of "platform.token.revoked" whose "/data/reason" is "revoked"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401

  @operation:revokeToken:200
  Scenario: Revoking the access token ends only it
    Given the request body is:
      """
      token={mcp.accessToken}&client_id={mcp.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200

  @operation:revokeToken:200
  Scenario: Unknown and foreign tokens answer the same
    Given the application "other" is registered in "acme"
    And the request body is:
      """
      token={mcp.refreshToken}&client_id={other.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      token=fort_unknown&client_id={other.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200

  @operation:revokeToken:400
  Scenario: Product credentials cannot be revoked
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      token={notes.credential}&client_id={mcp.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unsupported_token_type"
    And the response matches the documented schema

  @operation:revokeToken:400
  Scenario: A missing token is a bad request
    Given the request body is:
      """
      client_id={mcp.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_request"

  @operation:revokeToken:200 @operation:revokeToken:401
  Scenario: A confidential client must authenticate
    Given the application "portal" is registered in "acme" with "client_secret_basic"
    And the request body is:
      """
      token=fort_x&client_id={portal.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic {portal.basic}"
    And the request body is:
      """
      token=fort_x
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      token=fort_x&client_secret={portal.secret}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @operation:revokeToken:200
  Scenario: A client with a key revokes with a signed assertion
    Given the application "signer" is registered in "acme" with its public key
    And I remember a client assertion of "signer" for tenant "acme" with the audience "http://{acme.host}/api/platform/v1/auth/oauth/revoke" as "assertion"
    And the request body is:
      """
      token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 200

  @operation:revokeToken:429
  Scenario: Too many requests are limited
    Given I have used up my rate limit
    And the request body is:
      """
      token=x&client_id={mcp.clientId}
      """
    When I send POST "/api/platform/v1/auth/oauth/revoke" to tenant "acme"
    Then the response status is 429
