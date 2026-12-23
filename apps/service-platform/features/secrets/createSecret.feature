Feature: Create a secret
  Whoever holds `write` on a folder creates secrets in it. The value is never
  returned; events carry an HMAC of it. Each emits `platform.secret.created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @smoke @operation:createSecret:201 @event:platform.secret.created
  Scenario: A member with write stores a secret, whose value nothing repeats
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/reference" is "secret://payments/DB_PASSWORD"
    And the response value "/data/attributes/path" is "/payments"
    And the response value "/data/attributes/description" is "Password of the database"
    And the response value "/data/attributes/version" is "1"
    And the response has no value "/data/attributes/value"
    And the response has no value "/meta"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "secret"
    And the webhook receiver receives a delivery of "platform.secret.created"
    And the delivery value "/data/secretId" is "{secret}"
    And the delivery value "/data/reference" is "secret://payments/DB_PASSWORD"
    And the delivery value "/data/valueHmac" matches "^[A-Za-z0-9_-]{43}$"
    And the delivery value "/actor/id" is "{bob.id}"
    And the delivery does not contain "test-value-{scenario}"
    And no log of the installation contains "test-value-{scenario}"

  @operation:createSecret:201
  Scenario: A retry with the same Idempotency-Key gets the first answer
    Given the request header "Idempotency-Key" is "secret-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "API_KEY", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 201
    And I remember the response value "/data/id" as "first"
    Given the request header "Idempotency-Key" is "secret-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "API_KEY", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 201
    And the response value "/data/id" is "{first}"
    Given the request header "Idempotency-Key" is "secret-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "API_KEY", "value": "another-value", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 422
    And the response is the error "idempotency_key_reused"

  @operation:createSecret:400
  Scenario: A name that is no name of an environment variable is refused, without repeating the value
    Given the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "db-password", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/name"
    And the response does not contain "test-value-{scenario}"
    And the response matches the documented schema

  @operation:createSecret:400
  Scenario: A value has at most 64 KiB of UTF-8
    Given the request body creates the secret "LARGE" with a value of 65536 bytes
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 201
    Given the request body creates the secret "TOO_LARGE" with a value of 65537 bytes
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/value"

  @operation:createSecret:409
  Scenario: A name the folder already has is refused
    Given "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  @operation:createSecret:409 @operation:createSecretFolder:409
  Scenario: An organization has only so many folders and secrets
    Given an organization "globex" with the owner "gary"
    And "gary" filled the secret store of "globex" up to its limit of 25 entries
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "ONE_MORE", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "gary" sends POST "/api/platform/v1/secret-folders/{folder.root}/secrets" to tenant "globex"
    Then the response status is 409
    And the response is the error "secret_limit_reached"
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "name": "one-more" } } }
      """
    When "gary" sends POST "/api/platform/v1/secret-folders/{folder.root}/secret-folders" to tenant "globex"
    Then the response status is 409
    And the response is the error "secret_limit_reached"

  @operation:createSecret:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When I send POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecret:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "manage" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createSecret:404
  Scenario: An unknown folder is not found
    Given the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/secrets" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:createSecret:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secrets", "attributes": { "name": "DB_PASSWORD", "value": "test-value-{scenario}", "description": "Password of the database" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/secrets" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
