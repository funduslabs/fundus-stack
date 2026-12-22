Feature: Show the value of a secret of a source
  For a person with `reveal` on the folder the source backs, read from the
  source now. It emits `platform.secret.revealed`, as for a secret of the
  internal store.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the secret source holds "/kv/db/DB_PASSWORD" with the value "source-value" for "acme"
    And the secret source holds "/kv/API_KEY" with the value "source-value" for "acme"
    And the secret source holds "/kv/ZONE" with the value "source-value" for "acme"
    And "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    And "alice" gave the user "alice" the right "reveal" on the folder "/vault" of "acme"

  @operation:revealSecretFolder:200 @event:platform.secret.revealed
  Scenario: A person with reveal sees the value, and the event says so
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/secret" is "source-value"
    And the response value "/data/id" is "{folder.vault}"
    And the response header "Cache-Control" is "no-store"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.secret.revealed"
    And the delivery value "/data/reference" is "secret://vault/db/DB_PASSWORD"
    And the delivery value "/data/secretFolderId" is "{folder.vault}"
    And the delivery value "/data/valueHmac" matches "^[A-Za-z0-9_-]{43}$"
    And the delivery value "/actor/id" is "{alice.id}"
    And the delivery does not contain "source-value"
    And no log of the installation contains "source-value"

  @operation:revealSecretFolder:400
  Scenario: A malformed name is refused
    Given the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "db-password" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/name"
    And the response matches the documented schema

  @operation:revealSecretFolder:409
  Scenario: A folder of the internal store has no source
    Given "alice" created the secret folder "/payments" in "acme"
    And "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/reveal" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema

  @operation:revealSecretFolder:404
  Scenario: A secret the source does not have is not found
    Given the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "NOTHING" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 404
    And the response is the error "secret_not_found"
    And the response matches the documented schema

  @operation:revealSecretFolder:503
  Scenario: A source that is down is unavailable
    Given the secret source is unavailable
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 503
    And the response is the error "secret_source_unavailable"
    And the response matches the documented schema

  @operation:revealSecretFolder:502
  Scenario: A source that refuses the platform has failed
    Given the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secret-sources", "id": "{vault}", "attributes": { "url": "{sourceUrl}/unauthorized" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/secret-sources/{vault}" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 502
    And the response is the error "secret_source_auth_failed"
    And the response matches the documented schema

  @operation:revealSecretFolder:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When I send POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:revealSecretFolder:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "use" on the folder "/vault" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:revealSecretFolder:404
  Scenario: An unknown folder is not found
    Given the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/reveal" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:revealSecretFolder:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-entries", "attributes": { "path": "/db", "name": "DB_PASSWORD" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/reveal" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
