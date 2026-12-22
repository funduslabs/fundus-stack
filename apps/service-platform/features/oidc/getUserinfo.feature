Feature: Claims about the signed-in user (OIDC UserInfo)
  Takes an access token of a grant with `openid`; returns `sub`,
  `tenantId` and the claims the granted scopes cover. Anything else is
  `401` `invalid_token`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "mcp" is registered in "acme"

  @smoke @operation:getUserinfo:200
  Scenario: The claims follow the granted scopes
    Given "alice" signed in to the application "mcp" with the scope "openid email profile" in "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/sub" is "{alice.id}"
    And the response value "/tenantId" is "{acme.id}"
    And the response value "/email" is "{alice.email}"
    And the response value "/email_verified" is "true"
    And the response has the value "/name"
    And the response matches the documented schema

  @operation:getUserinfo:200
  Scenario: Without email and profile only sub and tenantId
    Given "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 200
    And the response has no value "/email"
    And the response has no value "/name"

  @operation:getUserinfo:401
  Scenario: Without a token
    When I send GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_token"
    And the response header "WWW-Authenticate" is "Bearer error=\"invalid_token\""
    And the response matches the documented schema

  @operation:getUserinfo:401
  Scenario Outline: Other credentials are no OAuth access token (<case>)
    Given the organization "acme" has the service account "robot"
    When "<principal>" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_token"

    Examples:
      | case                                | principal |
      | a browser session                   | alice     |
      | the access token of a service account | robot     |

  @operation:getUserinfo:401
  Scenario: A token of a grant without openid is refused
    Given the product "notes" is enabled for the organization "acme"
    And "alice" authorized the application "mcp" for "notes" in "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_token"

  @operation:getUserinfo:401
  Scenario: A deactivated user's tokens stop working
    Given the organization "acme" has the member "bob"
    And "bob" signed in to the application "mcp" with the scope "openid" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "id": "{bob.id}", "attributes": { "status": "deactivated" } } }
      """
    And the request header "If-Match" is "*"
    And "alice" sends PATCH "/api/platform/v1/organization/users/{bob.id}" to tenant "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    And the organization "acme" lists no relationship "tenant:{acme.id}#member@user:{bob.id}"
    And tenant "acme" has no consent of "{bob.id}"

  @operation:getUserinfo:401
  Scenario: A token of another organization is unknown here
    Given an organization "globex" with the owner "gina"
    And "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "globex"
    Then the response status is 401

  @operation:getUserinfo:429
  Scenario: The gateway limits the requests per client
    Given "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    And "mcp" has used up the rate limit of its client address
    When "mcp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response value "/error" is "rate_limited"
    And the response matches the documented schema
