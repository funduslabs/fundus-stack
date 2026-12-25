Feature: Import a .env file
  Whoever holds `write` on a folder imports the secrets of a `.env` file into
  it, all or none. The file is never returned, logged or repeated in an error,
  and there is no export. Each secret emits `platform.secret.created` or
  `platform.secret.updated`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"

  @operation:importSecretFolder:200 @event:platform.secret.created
  Scenario: A member with write imports a file, whose values nothing repeats
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.*"
    And "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "# The database\nexport DB_PASSWORD=\"test-value-{scenario} # 1\"\n\nAPI_KEY=first\nAPI_KEY=test-value-{scenario}\nCERTIFICATE=\"line one\nline two\"\n" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    And the response value "/data/id" is "{folder.payments}"
    And the response value "/meta/created/0" is "API_KEY"
    And the response value "/meta/created/1" is "CERTIFICATE"
    And the response value "/meta/created/2" is "DB_PASSWORD"
    And the response has no value "/meta/created/3"
    And the response has no value "/meta/replaced/0"
    And the response has no value "/meta/skipped/0"
    And the response does not contain "test-value-{scenario}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And the webhook receiver receives a delivery of "platform.secret.created" whose "/data/reference" is "secret://payments/API_KEY"
    And the delivery value "/data/version" is "1"
    And the delivery value "/actor/id" is "{bob.id}"
    And the delivery does not contain "test-value-{scenario}"
    And no log of the installation contains "test-value-{scenario}"
    When "alice" sends GET "/api/platform/v1/secrets?filter[path]=/payments&sort=name" to tenant "acme"
    Then the response value "/data/2/attributes/name" is "DB_PASSWORD"
    And I remember the response value "/data/2/id" as "secret"
    When "alice" sends POST "/api/platform/v1/secrets/{secret}/reveal" to tenant "acme"
    Then the response value "/meta/secret" is "test-value-{scenario} # 1"

  @operation:importSecretFolder:200 @event:platform.secret.updated
  Scenario: A secret the folder has is left alone, or replaced when asked
    Given "alice" stored the secret "DB_PASSWORD" with the value "old-value" in the folder "/payments" of "acme"
    And "alice" gave the user "alice" the right "reveal" on the folder "/payments" of "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret.updated"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}\nAPI_KEY=test-value" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/created/0" is "API_KEY"
    And the response value "/meta/skipped/0" is "DB_PASSWORD"
    And the response has no value "/meta/replaced/0"
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response value "/meta/secret" is "old-value"
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}", "shouldReplace": true } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/replaced/0" is "DB_PASSWORD"
    And the response has no value "/meta/created/0"
    And the response has no value "/meta/skipped/0"
    And the response matches the documented schema
    When "alice" sends POST "/api/platform/v1/secrets/{DB_PASSWORD}/reveal" to tenant "acme"
    Then the response value "/meta/secret" is "test-value-{scenario}"
    And the response value "/data/attributes/version" is "2"
    And the webhook receiver receives a delivery of "platform.secret.updated"
    And the delivery value "/data/secretId" is "{DB_PASSWORD}"
    And the delivery value "/data/changed/0" is "value"
    And the delivery does not contain "test-value-{scenario}"

  @operation:importSecretFolder:200
  Scenario: A retry with the same Idempotency-Key gets the first answer
    Given the request header "Idempotency-Key" is "import-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    Given the request header "Idempotency-Key" is "import-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/created/0" is "DB_PASSWORD"
    Given the request header "Idempotency-Key" is "import-{scenario}"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=another-value" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 422
    And the response is the error "idempotency_key_reused"

  @operation:importSecretFolder:422
  Scenario: A file with an entry that cannot be a secret imports nothing and is not repeated
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "API_KEY=test-value\ntest-value-{scenario}=x" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/content"
    And the response value "/errors/0/detail" matches "in line 2 "
    And the response does not contain "test-value-{scenario}"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/secrets" to tenant "acme"
    Then the response has no value "/data/0"

  @operation:importSecretFolder:422
  Scenario: A file holds at most 200 secrets
    Given the request body imports 201 secrets
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/content"

  @operation:importSecretFolder:422
  Scenario: A file without a secret is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "# nothing here\n" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"

  @operation:importSecretFolder:400
  Scenario: A body without the file is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": {} } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/content"
    And the response matches the documented schema

  @operation:importSecretFolder:409
  Scenario: A file that would pass the limit of the organization imports nothing
    Given an organization "globex" with the owner "gary"
    And "gary" filled the secret store of "globex" up to its limit of 25 entries
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "gary" sends POST "/api/platform/v1/secret-folders/{folder.root}/import" to tenant "globex"
    Then the response status is 409
    And the response is the error "secret_limit_reached"
    And the response matches the documented schema

  @operation:importSecretFolder:409
  Scenario: A folder a source backs is read-only
    Given "alice" registered the secret source "vault" in "acme"
    And "alice" opened the path "/kv" of the secret source "vault" as the folder "/vault" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.vault}/import" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_folder_read_only"

  @operation:importSecretFolder:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When I send POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:importSecretFolder:403
  Scenario: Without the right it is refused
    Given "alice" gave the user "bob" the right "manage" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:importSecretFolder:404
  Scenario: An unknown folder is not found
    Given the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/01900000-0327-7756-8e6b-6e6f776e0000/import" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    And the response matches the documented schema

  @operation:importSecretFolder:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-folders", "attributes": { "content": "DB_PASSWORD=test-value-{scenario}" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"

  @operation:importSecretFolder:200
  Scenario: A file of almost 1 MiB is imported, although JSON makes its request larger than that
    Given "alice" gave the user "bob" the right "write" on the folder "/payments" of "acme"
    And the request body imports a file of 1000000 empty lines and one secret
    When "bob" sends POST "/api/platform/v1/secret-folders/{folder.payments}/import" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/created/0" is "API_KEY"
