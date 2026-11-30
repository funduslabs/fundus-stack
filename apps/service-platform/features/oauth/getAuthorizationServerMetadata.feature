Feature: Authorization Server Metadata
  Each tenant is its own issuer. Its metadata (RFC 8414) names the
  endpoints under `/api/platform/v1/auth/oauth/` and the JWKS, which
  products find through the `iss` of a JWT.

  Background:
    Given an organization "acme" with the owner "alice"

  Scenario: The tenant's metadata names its issuer and JWKS
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://{acme.slug}.platform.test/"
    And the response value "/jwks_uri" is "http://{acme.slug}.platform.test/api/platform/v1/auth/oauth/jwks"
    And the response value "/token_endpoint" is "http://{acme.slug}.platform.test/api/platform/v1/auth/oauth/token"
    And the response header "Cache-Control" is "public, max-age=1"
    And the response matches the documented schema

  Scenario: The base host has no issuer
    When I send GET "/.well-known/oauth-authorization-server"
    Then the response status is 404
