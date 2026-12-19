Feature: OpenID Connect Discovery
  The Authorization Server Metadata plus the OpenID Connect fields; both
  documents agree on every shared field.

  @operation:getOpenIdConfiguration:200
  Scenario: The tenant's OpenID configuration
    Given an organization "acme" with the owner "alice"
    When I send GET "/.well-known/openid-configuration" to tenant "acme"
    Then the response status is 200
    And the response value "/issuer" is "http://{acme.host}/"
    And the response value "/authorization_endpoint" is "http://{acme.host}/api/platform/v1/auth/oauth/authorize"
    And the response value "/userinfo_endpoint" is "http://{acme.host}/api/platform/v1/auth/oauth/userinfo"
    And the response value "/id_token_signing_alg_values_supported" is "[\"RS256\"]"
    And the response value "/subject_types_supported" is "[\"public\"]"
    And the response value "/code_challenge_methods_supported" is "[\"S256\"]"
    And the response value "/authorization_response_iss_parameter_supported" is "true"
    And the response header "Cache-Control" is "public, max-age=1"
    And the response matches the documented schema

  @operation:getOpenIdConfiguration:429
  Scenario: The gateway limits the requests per client
    Given an organization "acme" with the owner "alice"
    And I have used up my rate limit
    When I send GET "/.well-known/openid-configuration" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
