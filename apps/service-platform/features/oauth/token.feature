Feature: Product credentials from the token endpoint
  Products get a credential for one tenant with the client credentials
  grant: `client_id` is the slug, the secret is the one configured for
  it, and the tenant is named in `resource` (on a tenant host it defaults
  to that tenant). The tenant must hold a license of the product in any
  status. The credential is a JWT with `aud: platform` and
  `sub: product:<slug>`, valid five minutes. The other grants come with
  the authorization server.

  Background:
    Given an organization "acme" with the owner "alice"
    And "alice" acquired "notes" in "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"

  Scenario: A product gets a credential on the base host with HTTP Basic
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/expires_in" is "300"
    And the access token header "typ" is "at+jwt"
    And the access token claim "aud" is "platform"
    And the access token claim "sub" is "product:notes"
    And the access token claim "principalType" is "product"
    And the access token claim "client_id" is "notes"
    And the access token claim "tenantId" is "{acme.id}"
    And the access token claim "iss" is "http://{acme.slug}.platform.test/"
    And the response matches the documented schema
    And I remember the response value "/access_token" as "credential"
    Given "notes" uses the bearer token "{credential}"
    When "notes" sends GET "/api/platform/v1/organization/licenses?filter[product]=notes" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "{notes.license}" in this order

  Scenario: On the tenant host the tenant is the host's, with the secret in the body
    Given the request body is:
      """
      grant_type=client_credentials&client_id=notes&client_secret=notes-test-secret
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the access token claim "tenantId" is "{acme.id}"

  Scenario: A tenant without a license of the product gets no credential
    Given an organization "globex" with the owner "gina"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{globex.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    And the response value "/error_description" is "no license of this product for the tenant"
    And the response header "Cache-Control" is "no-store"
    And the response matches the documented schema

  Scenario: An unknown tenant looks like one without a license
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:ten_unknown
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  Scenario: Another tenant than the host's is refused
    Given an organization "globex" with the owner "gina"
    And the request body is:
      """
      grant_type=client_credentials&client_id=notes&client_secret=notes-test-secret&resource=urn:fundus:tenant:{globex.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  Scenario: The base host needs the tenant named
    Given the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_request"

  Scenario: An unknown grant type is a bad request
    Given the request body is:
      """
      grant_type=password&username=alice
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 400
    And the response is the OAuth error "invalid_request"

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

  Scenario: Without client authentication there is no credential
    Given the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: Too many requests are limited
    Given I have used up my rate limit
    And the request body is:
      """
      grant_type=client_credentials&client_id=notes&client_secret=notes-test-secret
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 429
