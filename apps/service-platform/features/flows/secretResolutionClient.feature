Feature: A service uses its secrets through the platform SDK
  `createSecretBinder` of `@fundusstack/platform-sdk` binds the secrets an
  object of the service references, for the user who saves it, and
  `createSecretClient` resolves them, keeps them in memory and drops them
  when an event says so. Both run here as the service `notes` against the
  platform.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "TOKEN" with the value "first-value" in the folder "/payments" of "acme"
    And "alice" stored the secret "HEADER" with the value "header-value" in the folder "/payments" of "acme"
    And "alice" stored the secret "OTHER" with the value "other-value" in the folder "/payments" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And "alice" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "aliceJwt"

  @smoke
  Scenario: An object with several credentials is bound, resolved in one request, moved and deleted
    When the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN, secret://payments/HEADER, secret://payments/TOKEN"
    Then the save succeeded
    And the service resolves "secret://payments/TOKEN, secret://payments/HEADER" of "acme" to "first-value, header-value"
    And the service asked the platform for secrets 1 time
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[secret]={HEADER}" to tenant "acme"
    Then the response value "/data/0/attributes/object" is "notes/notebook:nb1"
    When the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN, secret://payments/OTHER"
    Then the save succeeded
    When "alice" sends GET "/api/platform/v1/secret-bindings?filter[secret]={HEADER}" to tenant "acme"
    Then the response has no value "/data/0"
    When the service deletes "notes/notebook:nb1" of "acme"
    And "alice" sends GET "/api/platform/v1/secret-bindings?filter[object]=notes/notebook:nb1" to tenant "acme"
    Then the response status is 200
    And the response has no value "/data/0"

  Scenario: A save that fails leaves no new binding and keeps the old one
    Given the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN"
    When the service fails to save "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/OTHER"
    Then the save failed with "conflict"
    And the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    And the service cannot resolve "secret://payments/OTHER" of "acme": "secret_not_bound"

  Scenario: Nothing is saved when the user may not use the secret
    Given "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/items/bob" to tenant "acme"
    And the stub product received GET "/notes/items/bob" with a valid platform JWT
    And I remember the platform JWT as "bobJwt"
    When the service saves "notes/notebook:nb1" of "acme" with "{bobJwt}" and the references "secret://payments/TOKEN"
    Then the save failed with "permission_missing"
    And the service cannot resolve "secret://payments/TOKEN" of "acme": "secret_not_bound"

  Scenario: The event of a new value ends the use of the old one
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN"
    And the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{TOKEN}", "attributes": { "value": "second-value" } } }
      """
    When "alice" sends PATCH "/api/platform/v1/secrets/{TOKEN}" to tenant "acme"
    Then the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    When the webhook receiver receives a delivery of "platform.secret.updated"
    And the service handles the delivery
    Then the service resolves "secret://payments/TOKEN" of "acme" to "second-value"

  Scenario: The event of a binding that ended takes the value away, also during an outage
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_binding.*"
    And the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN"
    And the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    When the service deletes "notes/notebook:nb1" of "acme"
    And the webhook receiver receives a delivery of "platform.secret_binding.deleted"
    And the service handles the delivery
    Then the service cannot resolve "secret://payments/TOKEN" of "acme": "secret_not_bound"
    Given the platform is out of reach of the service
    Then the service cannot resolve "secret://payments/TOKEN" of "acme": "unavailable"

  Scenario: An outage leaves the old value in use, an answer that the secret is not bound does not
    Given the service keeps a secret for 1 second
    And the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://payments/TOKEN"
    And the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    And the platform is out of reach of the service
    When 2 seconds pass
    Then the service resolves "secret://payments/TOKEN" of "acme" to "first-value"
    Given the platform is in reach of the service again
    And the service deletes "notes/notebook:nb1" of "acme"
    When 2 seconds pass
    Then the service cannot resolve "secret://payments/TOKEN" of "acme": "secret_not_bound"
    Given the platform is out of reach of the service
    Then the service cannot resolve "secret://payments/TOKEN" of "acme": "unavailable"

  Scenario: A secret of a source is bound and resolved like any other, but has no version
    Given the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    When the service saves "notes/notebook:nb1" of "acme" with "{aliceJwt}" and the references "secret://vault/db/DB_PASSWORD, secret://payments/TOKEN"
    Then the save succeeded
    And the service resolves "secret://vault/db/DB_PASSWORD, secret://payments/TOKEN" of "acme" to "source-value, first-value"
    And the service gets "secret://vault/db/DB_PASSWORD" of "acme" without a version
    When the service deletes "notes/notebook:nb1" of "acme"
    And "alice" sends GET "/api/platform/v1/secret-bindings?filter[object]=notes/notebook:nb1" to tenant "acme"
    Then the response has no value "/data/0"
