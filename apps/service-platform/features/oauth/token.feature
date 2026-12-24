Feature: Tokens from the token endpoint
  A service of the installation is a service account of its own: it gets
  a JWT for itself for one tenant with the client credentials grant.
  `client_id` is the slug, it authenticates with the secret configured for
  it or a signed assertion with the keys configured for it, the tenant is
  named in `resource` (on a tenant host it defaults to that tenant) and the
  receiver in `audience` (`platform` by default, `gateway`,
  else another service that the tenant has enabled). The JWT has the slug as `sub` and `client_id`
  and is valid 60 seconds. The product must be enabled for the tenant; a
  product that is not still gets a JWT for the platform, with which it
  deletes its data. Applications get no JWT of a service.

  Applications exchange an authorization code (single use, 60 seconds,
  bound to client, `redirect_uri`, the S256 PKCE challenge and the open
  browser session that authorized it) for an
  opaque access token, a refresh token and, with `openid`, an ID token.
  Refresh tokens rotate on every use; a reused code or rotated refresh
  token revokes the grant (`platform.token.revoked`, `reuse_detected`). Every
  secret is stored as a hash.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"

  @operation:token:200
  Scenario: A product gets a credential on the operator address with HTTP Basic
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/expires_in" is "60"
    And the access token header "typ" is "at+jwt"
    And the access token claim "aud" is "platform"
    And the access token claim "sub" is "notes"
    And the access token claim "client_id" is "notes"
    And the access token claim "tenantId" is "{acme.id}"
    And the access token claim "iss" is "http://{acme.host}/"
    And the response matches the documented schema
    And I remember the response value "/access_token" as "credential"
    Given "notes" uses the bearer token "{credential}"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Fundus-Consistency" is "full"
    And the request body is:
      """
      { "data": { "type": "subject-evaluations", "attributes": { "checks": [ { "resource": "tenant:{acme.id}", "permission": "notes_use", "subject": "user:{alice.id}" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/authz/subject-evaluations" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/results/0/isAllowed" is "true"

  @operation:token:200
  Scenario: On the tenant host the tenant is the host's
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "tenantId" is "{acme.id}"

  @operation:token:401
  Scenario: A secret in the body is refused, also next to HTTP Basic
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&client_id=notes&client_secret=notes-test-secret
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the response header "WWW-Authenticate" is "Basic realm=\"fundus\""
    And the response matches the documented schema

  @operation:token:400
  Scenario: A tenant that has not enabled the product gets no JWT for another service
    Given an organization "globex" with the owner "gina"
    And the product "wiki" is enabled for the organization "globex"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{globex.id}&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    And the response value "/error_description" is "this product is not enabled for the tenant"
    And the response header "Cache-Control" is "no-store"
    And the response matches the documented schema

  @operation:token:200 @operation:token:400
  Scenario: A product that is disabled again gets a JWT only for the platform
    Given the product "notes" is not enabled any more for the organization "acme"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 200
    And the access token claim "aud" is "platform"
    And the access token claim "sub" is "notes"
    Given the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  @operation:token:200
  Scenario: A product gets a JWT for another service that the tenant has enabled
    Given the product "wiki" is enabled for the organization "acme"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 200
    And the response value "/expires_in" is "60"
    And the access token claim "aud" is "wiki"
    And the access token claim "sub" is "notes"
    And the access token claim "client_id" is "notes"
    And the access token claim "tenantId" is "{acme.id}"
    And the response matches the documented schema

  @operation:token:400
  Scenario Outline: A JWT for <case> is refused
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=<audience>
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    And the response matches the documented schema

    Examples:
      | case                                 | audience |
      | a service that is not installed      | crm      |
      | a service the tenant has not enabled | wiki     |
      | the calling service itself           | notes    |

  @operation:token:200
  Scenario: A product authenticates with a signed assertion
    Given the product "wiki" is enabled for the organization "acme"
    And I remember a client assertion of the service "wiki" for tenant "acme" as "assertion"
    And the request body is:
      """
      grant_type=client_credentials&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "sub" is "wiki"
    And the access token claim "client_id" is "wiki"

  @operation:token:401
  Scenario: An assertion of another client than the client_id is refused
    Given the product "notes" is enabled for the organization "acme"
    And I remember a client assertion of the service "wiki" for tenant "acme" as "assertion"
    And the request body is:
      """
      grant_type=client_credentials&client_id=notes&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @operation:token:400
  Scenario: An unknown tenant looks like one that has not enabled the product
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:01900000-0001-7756-8e6b-6e6f776e0000
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  @operation:token:400
  Scenario: Another tenant than the host's is refused
    Given an organization "globex" with the owner "gina"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{globex.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  @operation:token:400
  Scenario: The operator address needs the tenant named
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_request"

  @operation:token:400
  Scenario: An unknown grant type is not supported
    Given the request body is:
      """
      grant_type=password&username=alice
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "unsupported_grant_type"
    And the response header "Cache-Control" is "no-store"

  @operation:token:401
  Scenario Outline: Client authentication must succeed
    Given the request header "Authorization" is "Basic <basic>"
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the response header "WWW-Authenticate" is "Basic realm=\"fundus\""
    And the response matches the documented schema

    Examples:
      | basic            |
      | bm90ZXM6d3Jvbmc= |
      | bGVnYWN5Ong=     |

  @operation:token:401
  Scenario: Without client authentication there is no credential
    Given the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @operation:token:429
  Scenario: Too many requests are limited
    Given I have used up my rate limit
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 429

  @operation:token:400
  Scenario: An application cannot use the client credentials grant
    Given the application "robot" is registered in "acme" with "client_secret_basic"
    And the request header "Authorization" is "Basic {robot.basic}"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"

  @operation:token:200
  Scenario: A public client exchanges its code with the PKCE verifier
    Given the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid%20email%20profile&nonce=n-1&state=s-1" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/expires_in" is "60"
    And the response value "/scope" is "openid profile email"
    And the response value "/access_token" matches "^foat_"
    And the response value "/refresh_token" matches "^fort_"
    And the ID token claim "iss" is "http://{acme.host}/"
    And the ID token claim "sub" is "{alice.id}"
    And the ID token claim "aud" is "{mcp.clientId}"
    And the ID token claim "nonce" is "n-1"
    And the ID token claim "tenantId" is "{acme.id}"
    And the ID token claim "email" is "{alice.email}"
    And the ID token claim "email_verified" is "true"
    And the ID token claim "amr" is "[\"otp\"]"
    And the ID token verifies with the JWKS of tenant "acme" for "{mcp.clientId}"
    And the response matches the documented schema

  @operation:token:200 @operation:token:400
  Scenario: A code works once; using it again revokes its grant
    Given the application "mcp" is registered in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.token.revoked"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/refresh_token" as "refresh"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    And the response header "Cache-Control" is "no-store"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.token.revoked" whose "/data/reason" is "reuse_detected"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={refresh}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  @operation:token:400
  Scenario Outline: A code is refused for <case>
    Given the application "mcp" is registered in "acme"
    And the application "other" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And I remember a PKCE verifier as "w"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      <body>
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "<error>"

    Examples:
      | case                     | body                                                                                                                                        | error           |
      | a wrong verifier         | grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={w}                         | invalid_grant   |
      | another redirect URI     | grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri=http://127.0.0.1:7778/callback&code_verifier={v}            | invalid_grant   |
      | another client           | grant_type=authorization_code&client_id={other.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}                       | invalid_grant   |
      | an unknown code          | grant_type=authorization_code&client_id={mcp.clientId}&code=unknown&redirect_uri={mcp.redirectUri}&code_verifier={v}                        | invalid_grant   |
      | another resource         | grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}&resource=https://x.test/ | invalid_target  |
      | a missing verifier       | grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}                                           | invalid_request |
      | a short verifier         | grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier=short                       | invalid_request |

  @operation:token:200 @operation:token:400
  Scenario: A code for a templated resource is exchanged only for that resource
    Given the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&resource=http://{acme.host}/api/notes/mcp/sales" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}&resource=http://{acme.host}/api/notes/mcp/support
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}&resource=http://{acme.host}/api/notes/mcp/sales
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response value "/access_token" matches "^foat_"
    And the response has no value "/id_token"
    And the response matches the documented schema

  @replica
  @operation:token:400
  Scenario: A code expires after its lifetime
    Given the service runs with the setting "platform.durations.authorizationCode" set to "5s"
    And the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    When 6 seconds pass
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  @operation:token:400
  Scenario: A code is refused once the session that authorized it has ended
    Given the application "mcp" is registered in "acme"
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={mcp.clientId}&redirect_uri={mcp.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And "alice" sends DELETE "/api/platform/v1/auth/sessions/current" to tenant "acme"
    When the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&client_id={mcp.clientId}&code={code}&redirect_uri={mcp.redirectUri}&code_verifier={v}
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  @operation:token:200 @operation:token:400
  Scenario: A refresh token rotates; the rotated one revokes the grant
    Given the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid profile" in "acme"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response value "/refresh_token" matches "^fort_"
    And the ID token claim "sub" is "{alice.id}"
    And the ID token has no claim "nonce"
    And the response matches the documented schema
    And I remember the response value "/refresh_token" as "next"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={next}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  @operation:token:200 @operation:token:400
  Scenario: More refreshes at once than the pool has connections do not hold up the platform
    The pool has 10 connections. The first refresh locks the token and the others wait for it, each with a
    connection; if the first needed a second one, nobody would be served any more.
    Given an organization "globex" with the owner "gina"
    And the application "mcp" is registered in "acme"
    And "alice" authorized the application "mcp" for "notes" in "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send 40 times at once POST "/api/platform/v1/auth/oauth/token" to tenant "acme", while "gina" of "globex" is served
    Then one of these requests is answered 200 and every other 400

  @operation:token:200 @operation:token:400
  Scenario: A refresh with another resource than the grant's is refused
    Given the application "mcp" is registered in "acme"
    And "alice" signed in to the application "mcp" with the scope "openid" in "acme"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}&resource=http://{acme.host}/api/notes/mcp
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  @operation:token:200 @operation:token:400
  Scenario: A refresh fails once the user may no longer use the product
    Given the organization "acme" has the member "bob"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the application "mcp" is registered in "acme"
    And "bob" authorized the application "mcp" for "notes" in "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": [{ "type": "permissions", "id": "notes.use" }] }
      """
    And "alice" sends DELETE "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  @operation:token:200 @operation:token:400
  Scenario: A refresh fails once the product is not enabled any more, and the permission of the user stays
    Given the organization "acme" has the member "bob"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And the application "mcp" is registered in "acme"
    And "bob" authorized the application "mcp" for "notes" in "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token={mcp.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    When "alice" sends GET "/api/platform/v1/organization/users/{bob.id}/relationships/permissions" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "notes.use" in this order

  @operation:token:200 @operation:token:401
  Scenario Outline: A confidential application without its registered method is refused (<case>)
    Given the application "app" is registered in "acme" with "client_secret_basic"
    And "alice" signed in to the application "app" with the scope "openid" in "acme"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token={app.refreshToken}<credentials>
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

    Examples:
      | case              | credentials                                                                                  |
      | no authentication |                                                                                              |
      | secret in body    | &client_secret={app.secret}                                                                  |
      | an assertion      | &client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion=a.b.c |

  @operation:token:200
  Scenario Outline: A client with a key obtains tokens with a signed assertion (<source>)
    Given the application "app" is registered in "acme" <registration>
    And I remember a PKCE verifier as "v"
    And "alice" sends GET "/api/platform/v1/auth/oauth/authorize?response_type=code&client_id={app.clientId}&redirect_uri={app.redirectUri}&code_challenge={v.challenge}&code_challenge_method=S256&scope=openid&nonce=n" to tenant "acme"
    And I remember the redirect parameter "authorization" as "authorization"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "authorization-decisions", "attributes": { "isApproved": true } } }
      """
    And "alice" sends POST "/api/platform/v1/auth/authorizations/{authorization}/decide" to tenant "acme"
    And I remember the redirect parameter "code" as "code"
    And I remember a client assertion of "app" for tenant "acme" as "first"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=authorization_code&code={code}&redirect_uri={app.redirectUri}&code_verifier={v}&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={first}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/refresh_token" as "refresh"
    Given I remember a client assertion of "app" for tenant "acme" with the audience "http://{acme.host}/api/platform/v1/auth/oauth/token" as "second"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token={refresh}&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={second}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200

    Examples:
      | source      | registration                   |
      | registered  | with its public key            |
      | from a URL  | with a URL of its public key   |

  @operation:token:401
  Scenario Outline: A client assertion that is not accepted (<case>)
    Given the application "app" is registered in "acme" with its public key
    And I remember a client assertion of "app" for tenant "acme" with the <claim> "<value>" as "assertion"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

    Examples:
      | case                  | claim    | value                |
      | expired               | lifetime | -120                 |
      | valid for too long    | lifetime | 3600                 |
      | wrongly addressed     | audience | https://example.com/ |
      | another issuer        | issuer   | 01900000-0011-7736-8f6d-656f6e650000          |
      | another subject       | subject  | 01900000-0011-7736-8f6d-656f6e650000          |
      | signed with other key | key      | other                |

  @replica
  @operation:token:400 @operation:token:401
  Scenario: A replayed assertion is refused by every replica
    Given the application "app" is registered in "acme" with its public key
    And I remember a client assertion of "app" for tenant "acme" as "assertion"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    When the requests of the scenario go to a second replica of the service
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @operation:token:200
  Scenario: A confidential application authenticates with HTTP Basic
    Given the application "app" is registered in "acme" with "client_secret_basic"
    And "alice" signed in to the application "app" with the scope "openid" in "acme"
    And the request header "Authorization" is "Basic {app.basic}"
    And the request body is:
      """
      grant_type=refresh_token&refresh_token={app.refreshToken}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200

  @operation:token:401
  Scenario: A public client that sends a secret is refused
    Given the application "mcp" is registered in "acme"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&client_secret=anything&refresh_token=fort_x
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the response matches the documented schema

  @operation:token:401
  Scenario: An application of another organization is unknown here
    Given an organization "globex" with the owner "gina"
    And the application "mcp" is registered in "globex"
    And the request body is:
      """
      grant_type=refresh_token&client_id={mcp.clientId}&refresh_token=fort_x
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @replica
  @operation:token:401
  Scenario: Without oauth.jwksUri.canReachPrivateNetworks a key URL at a private address is neither fetched nor registered
    Anyone may register a client, so by default the way out reaches no
    private network for a `jwks_uri` (policy § 9.5 (6)). The tests allow it;
    the key server runs on a private address of this machine.

    Given the application "app" is registered in "acme" with a URL of its public key
    And the service runs with the setting "platform.oauth.jwksUri.canReachPrivateNetworks" off
    And I remember a client assertion of "app" for tenant "acme" as "assertion"
    And the request body is:
      """
      grant_type=refresh_token&client_id={app.clientId}&refresh_token=fort_x&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    Given the request header "Content-Type" is "application/json"
    And the request body is:
      """
      { "client_name": "Bad", "redirect_uris": ["https://app.example.com/callback"], "token_endpoint_auth_method": "private_key_jwt", "jwks_uri": "https://10.0.0.1/jwks" }
      """
    When I send POST "/api/platform/v1/auth/oauth/register" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_client_metadata"
