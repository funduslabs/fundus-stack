Feature: OAuth stays inside its organization
  The two-tenant check for the authorization
  server: applications, consents, pending authorizations and tokens of
  one organization do not exist for another, on its host or with its
  credentials.

  Background:
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the application "garyApp" is registered in "globex"
    And "gary" signed in to the application "garyApp" with the scope "openid" in "globex"
    And I remember a PKCE verifier as "v"
    And "gary" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={garyApp.clientId}&redirect_uri={garyApp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20email&nonce=n" to tenant "globex"
    And I remember the redirect parameter "authorization" as "garyAuthorization"

  Scenario Outline: Reading another organization's OAuth resources is not found
    When "alice" sends GET "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | path                                                                            |
      | /api/platform/v1/organization/applications/{garyApp.clientId}                   |
      | /api/platform/v1/organization/users/{gary.id}/authorized-applications/{garyApp.clientId}   |
      | /api/platform/v1/auth/authorizations/{garyAuthorization}                        |

  @operation:updateApplication:404
  Scenario Outline: Changing another organization's OAuth resources is not found
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      <body>
      """
    When "alice" sends <method> "<path>" to tenant "acme"
    Then the resource of the other organization is not found
    And the response is the error "not_found"

    Examples:
      | method | path                                                                          | body                                                                                                   |
      | PATCH  | /api/platform/v1/organization/applications/{garyApp.clientId}                 | { "data": { "type": "applications", "id": "{garyApp.clientId}", "attributes": { "status": "blocked" } } } |
      | POST   | /api/platform/v1/auth/authorizations/{garyAuthorization}/decide             | { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }                    |

  Scenario: Revoking another organization's authorisation is not found
    When "alice" sends DELETE "/api/platform/v1/organization/users/{gary.id}/authorized-applications/{garyApp.clientId}" to tenant "acme"
    Then the resource of the other organization is not found

  Scenario: Lists leave out the other organization
    When "alice" sends GET "/api/platform/v1/organization/applications" to tenant "acme"
    Then the response does not list the resource "{garyApp.clientId}"
    When "alice" sends GET "/api/platform/v1/organization/users/{gary.id}/authorized-applications" to tenant "acme"
    Then the response lists nothing of the other organization

  Scenario: Tokens and applications of another organization are unknown on this host
    When "garyApp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "acme"
    Then the response status is 401
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={garyApp.clientId}&redirect_uri={garyApp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    Then the response status is 400
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={garyApp.clientId}&refresh_token={garyApp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    When "garyApp" sends GET "/api/platform/v1/auth/oauth/userinfo" to tenant "globex"
    Then the response status is 200

  Scenario: A templated resource and its tokens stay with their organization
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And "gary" authorized the application "garyApp" for "notes" in "globex"
    And the application "acmeApp" is registered in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={acmeApp.clientId}&redirect_uri={acmeApp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=s&resource=http://{globex.host}/api/notes/mcp/sales" to tenant "acme"
    Then the redirect parameter "error" is "invalid_target"
    Given "garyApp" uses the bearer token "{garyApp.accessToken}"
    When "garyApp" sends GET "/api/notes/mcp/sales" to tenant "acme"
    Then the response status is 401
    And the response header "WWW-Authenticate" is "Bearer resource_metadata=\"http://{acme.host}/.well-known/oauth-protected-resource/api/notes/mcp/sales\""
    When "garyApp" sends GET "/api/notes/mcp/sales" to tenant "globex"
    Then the response status is 200
