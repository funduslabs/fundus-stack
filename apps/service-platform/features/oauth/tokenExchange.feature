Feature: Token exchange for a call between services
  A service that handles a request exchanges the JWT it received (`aud` is
  that service) for a JWT of the service it calls, without sending the JWT
  it received on (policy § 9.7 (1)). The new JWT keeps `sub` and `tenantId`,
  has the requested service as `aud`, names the calling service in `act` and
  `client_id`, and is valid 60 seconds. The calling service authenticates as
  its own service account; only the platform and enabled services are known
  receivers, never the secret provider, which takes only the service's own
  JWT; an application of a tenant cannot exchange.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="

  Scenario: A service exchanges the JWT it received for a JWT of another service
    Given the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=wiki
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/issued_token_type" is "urn:ietf:params:oauth:token-type:access_token"
    And the response value "/expires_in" is "60"
    And the access token header "typ" is "at+jwt"
    And the access token claim "aud" is "wiki"
    And the access token claim "sub" is "{alice.id}"
    And the access token claim "act" is "{\"sub\":\"notes\"}"
    And the access token claim "client_id" is "notes"
    And the access token claim "tenantId" is "{acme.id}"
    And the response matches the documented schema

  Scenario: A received JWT is not exchanged for one of the secret provider
    Given the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=secret-provider
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  Scenario: A service exchanges the JWT it received for a JWT of the platform, which acts as the caller
    Given the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "aud" is "platform"
    And the access token claim "sub" is "{alice.id}"
    And the access token claim "act" is "{\"sub\":\"notes\"}"
    And I remember the response value "/access_token" as "exchanged"
    Given "notes-for-alice" uses the bearer token "{exchanged}"
    When "notes-for-alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 200

  Scenario: The platform answers 401 to the JWT a service received and sends on
    Given "notes-for-alice" uses the bearer token "{forwarded}"
    When "notes-for-alice" sends GET "/api/platform/v1/organization" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  Scenario: The operator address needs no tenant, the JWT names it
    Given the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 200
    And the access token claim "tenantId" is "{acme.id}"

  Scenario Outline: A service that authenticates wrongly gets nothing (<case>)
    Given the request header "Authorization" is "<authorization>"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

    Examples:
      | case               | authorization                      |
      | a wrong secret     | Basic bm90ZXM6d3Jvbmc=             |
      | an unknown service | Basic Y3JtOmNybS10ZXN0LXNlY3JldA== |

  Scenario: A JWT that another service received is refused
    Given the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    And the response matches the documented schema

  Scenario Outline: A subject token that is not accepted (<case>)
    Given the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token=<token>&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

    Examples:
      | case             | token        |
      | not a JWT        | nonsense     |
      | signed by nobody | {forwarded}x |

  Scenario: A subject token is refused after it expired
    Given 35 seconds pass
    And 35 seconds pass
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"

  Scenario: An application cannot exchange a token
    Given the application "robot" is registered in "acme" with "client_secret_basic"
    And the request header "Authorization" is "Basic {robot.basic}"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"

  Scenario: A service account of a tenant cannot exchange a token
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: The JWT of a tenant is no subject for a request to another tenant's address
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:access_token&audience=platform
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "globex"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
