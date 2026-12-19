Feature: Authorization Server Metadata
  Each tenant is its own issuer. Its metadata (RFC 8414) names the
  endpoints under `/api/platform/v1/auth/oauth/` and the JWKS, which
  products find through the `iss` of a JWT.

  Background:
    Given an organization "acme" with the owner "alice"

  @operation:getAuthorizationServerMetadata:200
  Scenario: The tenant's metadata names its issuer and JWKS
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://{acme.host}/"
    And the response value "/jwks_uri" is "http://{acme.host}/api/platform/v1/auth/oauth/jwks"
    And the response value "/token_endpoint" is "http://{acme.host}/api/platform/v1/auth/oauth/token"
    And the response value "/token_endpoint_auth_methods_supported" is "[\"none\",\"client_secret_basic\",\"private_key_jwt\"]"
    And the response value "/revocation_endpoint_auth_methods_supported" is "[\"none\",\"client_secret_basic\",\"private_key_jwt\"]"
    And the response value "/token_endpoint_auth_signing_alg_values_supported" is "[\"ES256\",\"PS256\",\"RS256\"]"
    And the response header "Cache-Control" is "public, max-age=1"
    And the response matches the documented schema

  Scenario: The operator address has no issuer
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404

  @operation:getAuthorizationServerMetadata:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
