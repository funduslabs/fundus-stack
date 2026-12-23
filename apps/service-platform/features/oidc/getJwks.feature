Feature: Signing keys of platform JWTs
  The JWKS lists the public keys that verify product JWTs and product
  credentials. Keys rotate on a schedule (`durations.signingKeyRotation`,
  6 s in tests): the first JWT signed once the next key is due creates
  it, the new key is published twice `max-age` (`durations.jwksMaxAge`,
  1 s in tests) before it signs, and an old key stays published after it
  stopped signing, so cached key sets and issued JWTs keep verifying.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"

  @smoke @operation:getJwks:200
  Scenario: The JWKS is public and cacheable on every host
    When I send GET "/api/platform/v1/auth/oauth/jwks" to tenant "acme"
    Then the response status is 200
    And the response content type is "application/jwk-set+json"
    And the response header "Cache-Control" is "public, max-age=1"
    And the JWKS lists 1 or more keys
    And the response value "/keys/0/alg" is "RS256"
    And the response matches the documented schema
    When I send GET "/api/platform/v1/auth/oauth/jwks"
    Then the response status is 200

  @operation:getJwks:200
  Scenario: Keys rotate with an overlap
    # The gateway keeps a JWT for its caller while it is valid, so each call that must be signed comes from another user.
    Given the organization "acme" has the member "bob"
    And the organization "acme" has the member "carol"
    When "alice" sends GET "/api/notes/first" to tenant "acme"
    Then the stub product received GET "/notes/first" with a valid platform JWT
    And I remember the key of the platform JWT as "firstKey"
    When 5 seconds pass
    And "bob" sends GET "/api/notes/between" to tenant "acme"
    And 3 seconds pass
    And "carol" sends GET "/api/notes/second" to tenant "acme"
    Then the stub product received GET "/notes/second" with a valid platform JWT
    And I remember the key of the platform JWT as "secondKey"
    And the value "secondKey" differs from the value "firstKey"
    When I send GET "/api/platform/v1/auth/oauth/jwks" to tenant "acme"
    Then the JWKS lists the key "{firstKey}"
    And the JWKS lists the key "{secondKey}"

  @operation:getJwks:429
  Scenario: The gateway limits the requests per client
    Given I have used up my rate limit
    When I send GET "/api/platform/v1/auth/oauth/jwks" to tenant "acme"
    Then the response status is 429
    And the response has the header "Retry-After"
    And the response is the error "rate_limited"
    And the response matches the documented schema
