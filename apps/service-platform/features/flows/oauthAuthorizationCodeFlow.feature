Feature: An MCP client acts as a user in a product
  The whole authorization code flow with PKCE as a black box, with the
  stub product as the resource server: the client finds the
  authorization server from the product's 401, registers itself, sends
  the user through authorize and consent, exchanges the code, and calls
  the product through the proxy, which mints the product JWT with the
  client in `act`. The resource is one value of the stub's templated
  `/mcp/{virtualServer}`, like a virtual server of the MCP gateway. The
  token is bound to that product, not to the one path: which virtual
  servers the user may reach is the product's decision.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" acquired "notes" in "acme"
    And "alice" acquired "wiki" in "acme"
    And the organization "acme" has the member "bob"
    And "alice" gave the permission "notes.use" to "bob" in "acme"

  Scenario: Discovery, registration, consent, code exchange and a call through the proxy
    When I send GET "/api/notes/mcp/sales" to tenant "acme"
    Then the response status is 401
    And the response header "WWW-Authenticate" is "Bearer resource_metadata=\"http://{acme.slug}.platform.test/.well-known/oauth-protected-resource/api/notes/mcp/sales\""
    When I send GET "/.well-known/oauth-protected-resource/api/notes/mcp/sales" to tenant "acme"
    Then the response value "/resource" is "http://{acme.slug}.platform.test/api/notes/mcp/sales"
    And the response value "/authorization_servers/0" is "http://{acme.slug}.platform.test/"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response value "/registration_endpoint" is "http://{acme.slug}.platform.test/api/platform/v1/auth/oauth/register"
    Given the application "Claude" is registered in "acme"
    And I remember a PKCE verifier as "v"
    When "bob" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={Claude.clientId}&redirect_uri={Claude.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=st&resource=http://{acme.slug}.platform.test/api/notes/mcp/sales" to tenant "acme"
    Then the response redirects to "http://{acme.slug}.platform.test/consent"
    And I remember the redirect parameter "authorization" as "authorization"
    When "bob" sends GET "/api/platform/v1/auth/authorizations/{authorization}" to tenant "acme"
    Then the response value "/data/attributes/product" is "notes"
    Given the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "approved": true } } }
      """
    When "bob" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decision" to tenant "acme"
    Then the redirect parameter "state" is "st"
    And I remember the redirect parameter "code" as "code"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={Claude.clientId}&code={code}&redirect_uri={Claude.redirectUri}&code_verifier={v}&resource=http://{acme.slug}.platform.test/api/notes/mcp/sales
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response has no value "/id_token"
    And I remember the response value "/access_token" as "access"
    Given "Claude" uses the bearer token "{access}"
    When "Claude" sends GET "/api/notes/mcp/sales" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/mcp/sales" with a valid platform JWT
    And the platform JWT claim "sub" is "{bob.id}"
    And the platform JWT claim "act" is "{\"sub\":\"{Claude.clientId}\"}"
    When "Claude" sends GET "/api/notes/mcp/support" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/notes/mcp/support" with a valid platform JWT
    When "Claude" sends GET "/api/wiki/pages" to tenant "acme"
    Then the response status is 401
    When "Claude" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401

  Scenario Outline: A 401 points to the resource the path is at or below (<path>)
    When I send GET "<path>" to tenant "acme"
    Then the response status is 401
    And the response header "WWW-Authenticate" is "Bearer resource_metadata=\"http://{acme.slug}.platform.test/.well-known/oauth-protected-resource<resource>\""

    Examples:
      | path                         | resource             |
      | /api/notes/mcp               | /api/notes/mcp       |
      | /api/notes/mcp/              | /api/notes/mcp       |
      | /api/notes/mcp/sales         | /api/notes/mcp/sales |
      | /api/notes/mcp/sales/message | /api/notes/mcp/sales |
      | /api/notes/mcp/.hidden       | /api/notes/mcp       |

  Scenario Outline: A 401 elsewhere has no resource metadata (<path>)
    When I send GET "<path>" to tenant "acme"
    Then the response status is 401
    And the response has no header "WWW-Authenticate"

    Examples:
      | path            |
      | /api/notes/mcpx |
      | /api/notes/docs |
      | /api/wiki/mcp   |

  Scenario: The product re-checks notes.use on every call
    Given the application "Claude" is registered in "acme"
    And "bob" authorized the application "Claude" for "notes" in "acme"
    And the request body is:
      """
      { "data": [{ "type": "permissions", "id": "notes.use" }] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    When "Claude" sends GET "/api/notes/mcp" to tenant "acme"
    Then the response status is 403

  Scenario: Sign in with Fundus: an ID token any application can verify
    Given the application "Portal" is registered in "acme"
    And "bob" signed in to the application "Portal" with the scope "openid email profile" in "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={Portal.clientId}&refresh_token={Portal.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the ID token verifies with the JWKS of tenant "acme" for "{Portal.clientId}"
    And the ID token claim "sub" is "{bob.id}"
    And the ID token claim "email" is "{bob.email}"
