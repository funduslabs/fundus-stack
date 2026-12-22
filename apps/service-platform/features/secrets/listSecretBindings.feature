Feature: List which service uses which secret
  A service sees its own bindings, everybody else those of the secrets they
  hold a right on.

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

  @operation:listSecretBindings:200
  Scenario: An owner sees who uses a secret, for which object
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[secret]={DB_PASSWORD}" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "{binding}"
    And the response value "/data/0/relationships/consumer/data/id" is "notes"
    And the response has no value "/data/1"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[consumer]=wiki" to tenant "acme"
    Then the response has no value "/data/0"
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[object]=notes/notebook:nb1&sort=-createdAt" to tenant "acme"
    Then the response value "/data/0/id" is "{binding}"

  @operation:listSecretBindings:200
  Scenario: A service sees its own, a member without a right none
    When "notes" sends GET "/api/platform/v1/secret-bindings?filter[object]=notes/notebook:nb1" to tenant "acme"
    Then the response value "/data/0/id" is "{binding}"
    When "bob" sends GET "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/0"

  @operation:listSecretBindings:200
  Scenario: A reference finds the bindings of a secret of either store
    Given "alice" stored the secret "API_KEY" with the value "test-value" in the folder "/payments" of "acme"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://vault/db/DB_PASSWORD", "object": "notes/notebook:nb2" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "sourceBinding"
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[reference]=secret://vault/db/DB_PASSWORD" to tenant "acme"
    Then the response status is 200
    And the response value "/data/0/id" is "{sourceBinding}"
    And the response has no value "/data/1"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[reference]=secret://payments/DB_PASSWORD" to tenant "acme"
    Then the response value "/data/0/id" is "{binding}"
    And the response has no value "/data/1"
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[reference]=secret://payments/DB_PASSWORD,secret://vault/db/DB_PASSWORD" to tenant "acme"
    Then the response value "/data/1/id" is "{sourceBinding}"
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[reference]=secret://payments/API_KEY" to tenant "acme"
    Then the response has no value "/data/0"
    When "bob" sends GET "/api/platform/v1/secret-bindings?filter[reference]=secret://vault/db/DB_PASSWORD" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/0"

  @operation:listSecretBindings:400
  Scenario: A filter that is no reference is refused
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[reference]=payments/DB_PASSWORD" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[reference]"
    And the response matches the documented schema

  @operation:listSecretBindings:400
  Scenario: An unknown sort field is refused
    When "alice" sends GET "/api/platform/v1/secret-bindings?sort=object" to tenant "acme"
    Then the response status is 400
    And the response matches the documented schema

  @operation:listSecretBindings:401
  Scenario: Without a session it is refused
    When I send GET "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:listSecretBindings:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
