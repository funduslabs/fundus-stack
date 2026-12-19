Feature: Start an authorization (code flow with PKCE)
  The browser endpoint of the authorization server. The application and
  its `redirect_uri` must match a registration exactly (loopback ports
  aside); otherwise an error page, never a redirect. Without a session the
  browser goes to the sign-in screen and comes back; without a remembered
  consent to the consent screen; otherwise back to the application with a
  code, `state` unchanged and `iss`. Errors after the client check are
  redirected with `error`, `state` and `iss`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"

  @operation:authorize:302
  Scenario: Without a session the browser signs in first and comes back
    When I send GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&login_hint=alice%40example.com" to tenant "acme"
    Then the response status is 302
    And the response header "Cache-Control" is "no-store"
    And the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "returnTo" is "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri=http%3A%2F%2F127.0.0.1%3A7777%2Fcallback&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&login_hint=alice%40example.com"
    And the redirect parameter "login_hint" is "alice@example.com"

  @operation:authorize:302
  Scenario: A signed-in user without a consent goes to the consent screen
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20email&nonce=n&state=s-1" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/consent"
    And the redirect has the parameter "authorization"
    And the response matches the documented schema

  @operation:authorize:302
  Scenario: A remembered consent goes straight back with a code, state and iss, which the application redeems
    Given "alice" signed in to the application "mcp" with the scope "openid email" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&state=s%20%2B1" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://127.0.0.1:7777/callback"
    And the redirect has the parameter "code"
    And the redirect parameter "state" is "s +1"
    And the redirect parameter "iss" is "http://{acme.host}/"
    Given I remember the redirect parameter "code" as "code"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response has the value "/access_token"

  @operation:authorize:302
  Scenario: prompt=consent asks again
    Given "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&prompt=consent" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/consent"

  @operation:authorize:302
  Scenario: More claims than consented ask again
    Given "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20profile&nonce=n" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/consent"

  @operation:authorize:302
  Scenario: prompt=login sends a signed-in user to the sign-in screen without asking again on return
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&prompt=login" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "prompt" is "login"
    And the redirect parameter "returnTo" is "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri=http%3A%2F%2F127.0.0.1%3A7777%2Fcallback&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n"

  @operation:authorize:302
  Scenario: An authentication older than max_age needs a new sign-in
    When 2 seconds pass
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&max_age=1" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/sign-in"
    And the redirect parameter "prompt" is "login"
    And the redirect parameter "returnTo" is "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri=http%3A%2F%2F127.0.0.1%3A7777%2Fcallback&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n"

  @operation:authorize:302
  Scenario: The port of a loopback redirect URI may change
    Given "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri=http://127.0.0.1:51234/callback&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://127.0.0.1:51234/callback"
    And the redirect has the parameter "code"

  @operation:authorize:302
  Scenario: Parameters the API does not list are ignored
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&ui_locales=de&display=page" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/consent"

  @operation:authorize:302
  Scenario Outline: Errors after the client check go back to the application (<error>)
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&state=s-2&<parameters>" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://127.0.0.1:7777/callback"
    And the redirect parameter "error" is "<error>"
    And the redirect has the parameter "error_description"
    And the redirect parameter "state" is "s-2"
    And the redirect parameter "iss" is "http://{acme.host}/"
    And the redirect has no parameter "code"

    Examples:
      | parameters                                                                 | error            |
      | scope=openid%20admin&nonce=n                                               | invalid_scope    |
      | scope=email                                                                | invalid_scope    |
      | scope=openid                                                               | invalid_request  |
      | resource=http://{acme.host}/api/notes/other                  | invalid_target   |
      | resource=http://{acme.host}/api/notes/mcp/sales/tools        | invalid_target   |
      | resource=http://{acme.host}/api/notes/mcp/..hidden           | invalid_target   |
      | resource=http://{acme.host}/api/notes/x/../mcp/sales         | invalid_target   |
      | resource=http://{acme.host}/api/notes/mcp/%2573ales          | invalid_target   |
      | resource=http://{acme.host}/api/notes/mcp/sales%23           | invalid_target   |
      | resource=http://{acme.host}/api/notes/mcp                    | access_denied    |
      | resource=http://{acme.host}/api/notes/mcp/sales              | access_denied    |
      | scope=openid&nonce=n&prompt=none                                           | consent_required |

  @operation:authorize:302
  Scenario: prompt=none without a session is login_required
    When I send GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n&prompt=none" to tenant "acme"
    Then the response status is 302
    And the redirect parameter "error" is "login_required"

  @operation:authorize:302
  Scenario Outline: A product that is not enabled is denied, also to the owner (<resource>)
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&resource=http://{acme.host}/<resource>" to tenant "acme"
    Then the response status is 302
    And the redirect parameter "error" is "access_denied"
    And the redirect has no parameter "code"

    Examples:
      | resource            |
      | api/notes/mcp       |
      | api/notes/mcp/sales |

  @operation:authorize:302
  Scenario Outline: A product resource needs the product enabled and notes.use (<resource>)
    Given the product "notes" is enabled for the organization "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&resource=http://{acme.host}/<resource>" to tenant "acme"
    Then the response status is 302
    And the response redirects to "http://{acme.host}/consent"

    Examples:
      | resource            |
      | api/notes/mcp       |
      | api/notes/mcp/sales |

  @operation:authorize:400
  Scenario Outline: The client check fails with an error page, never a redirect (<case>)
    Given the application "blocked" is registered in "acme"
    And "alice" blocked the application "blocked" in "acme"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id=<client>&redirect_uri=<redirect>&code_challenge={v.challenge}&code_challenge_method=<method>&scope=openid&nonce=n" to tenant "acme"
    Then the response status is 400
    And the response content type is "text/html"
    And the response has no header "Location"
    And the response matches the documented schema

    Examples:
      | case                     | client               | redirect                             | method |
      | an unknown client        | 01900000-0011-7756-8e6b-6e6f776e0000          | {mcp.redirectUri}                    | S256   |
      | an unregistered redirect | {mcp.clientId}       | https://evil.test/callback           | S256   |
      | another loopback path    | {mcp.clientId}       | http://127.0.0.1:7777/other          | S256   |
      | a blocked application    | {blocked.clientId}   | {blocked.redirectUri}                | S256   |
      | the plain method         | {mcp.clientId}       | {mcp.redirectUri}                    | plain  |

  @operation:authorize:400
  Scenario: An application of another organization is unknown here
    Given an organization "globex" with the owner "gina"
    And the application "foreign" is registered in "globex"
    When "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={foreign.clientId}&redirect_uri={foreign.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    Then the response status is 400

  @operation:authorize:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge=x&code_challenge_method=S256&scope=openid" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
