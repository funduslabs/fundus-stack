Feature: Read a binding
  For the service itself and whoever holds a right on the folder of the secret.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"

  @operation:getSecretBinding:200
  Scenario: The service reads its own binding
    When "notes" sends GET "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/reference" is "secret://payments/DB_PASSWORD"
    And the response has the header "ETag"
    And the response matches the documented schema

  @operation:getSecretBinding:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:getSecretBinding:403
  Scenario: Without the right it is refused
    When "bob" sends GET "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:getSecretBinding:404
  Scenario: An unknown binding is not found
    When "alice" sends GET "/api/platform/v1/secret-bindings/01900000-0327-7756-8e6b-6e6f776e0000" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:getSecretBinding:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
