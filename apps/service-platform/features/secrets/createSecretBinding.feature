Feature: Bind a secret to a service
  A service binds a secret to itself when an object that needs one is saved:
  it acts for the user, who has to hold `use` on the secret. A person binds
  the secrets the manifest of a service declares. Each emits
  `platform.secret_binding.created`.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And "alice" created the secret folder "/payments" in "acme"
    And "alice" stored the secret "DB_PASSWORD" with the value "test-value" in the folder "/payments" of "acme"
    And the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"

  @smoke @operation:createSecretBinding:201 @event:platform.secret_binding.created
  Scenario: A service that acts for a user who may use the secret binds it to itself
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.secret_binding.*"
    And "alice" gave the user "bob" the right "use" on the folder "/payments" of "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-bob" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" } } }
      """
    When "notes-for-bob" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/reference" is "secret://payments/DB_PASSWORD"
    And the response value "/data/attributes/object" is "notes/notebook:nb1"
    And the response value "/data/attributes/declaredName" is "null"
    And the response value "/data/relationships/consumer/data/id" is "notes"
    And the response value "/data/relationships/secret/data/id" is "{DB_PASSWORD}"
    And the response has the header "ETag"
    And the response matches the documented schema
    And I remember the response value "/data/id" as "binding"
    And the webhook receiver receives a delivery of "platform.secret_binding.created"
    And the delivery value "/data/secretBindingId" is "{binding}"
    And the delivery value "/data/consumer" is "notes"
    And the delivery value "/data/object" is "notes/notebook:nb1"
    And the delivery value "/actor/id" is "{bob.id}"

  @operation:createSecretBinding:201 @operation:createSecretBinding:403
  Scenario: A service that acts for a service account binds only a secret that account may use, and to itself
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And "alice" gave the service account "robot" the right "list" on the folder "/payments" of "acme"
    And "alice" signed in the service account "robot" in "acme" with a new client secret
    And the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    And "robotNotes" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-robot" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" } } }
      """
    When "notes-for-robot" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    Given "alice" gave the service account "robot" the right "use" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" } } }
      """
    When "notes-for-robot" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 201
    And the response value "/data/relationships/consumer/data/id" is "notes"

  @operation:createSecretBinding:201 @operation:createSecretBinding:422
  Scenario: An admin binds a secret the manifest declares, and no other name
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "declaredName": "SMTP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/declaredName" is "SMTP_PASSWORD"
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "declaredName": "OTHER" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/attributes/declaredName"
    When "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response value "/data/attributes/declaredSecrets/0/name" is "SMTP_PASSWORD"

  @operation:createSecretBinding:403
  Scenario: A service cannot bind a secret its user may only see, nor one to another service
    Given "alice" gave the user "bob" the right "list" on the folder "/payments" of "acme"
    And "alice" gave the permission "notes.use" to "bob" in "acme"
    And "bob" sends GET "/api/notes/items" to tenant "acme"
    And the stub product received GET "/notes/items" with a valid platform JWT
    And I remember the platform JWT as "forwarded"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={forwarded}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "notes-for-bob" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" } } }
      """
    When "notes-for-bob" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema
    Given "alice" gave the user "bob" the right "use" on the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "wiki" } } } } }
      """
    When "notes-for-bob" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createSecretBinding:422
  Scenario: A secret nobody may see and one that does not exist look the same
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/reference"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/NOTHING", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "bob" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the response is the error "validation_failed"

  @operation:createSecretBinding:422
  Scenario: A person has to name a service of the organization
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the error source pointer is "/data/relationships/consumer/data/id"
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "wiki" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 422
    And the response is the error "grantee_unknown"

  @operation:createSecretBinding:409
  Scenario: The same binding again, and a second secret for a declared name, are refused
    Given "alice" stored the secret "OTHER" with the value "test-value" in the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 409
    And the response is the error "secret_binding_exists"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "declaredName": "SMTP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/OTHER", "declaredName": "SMTP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 409

  @operation:createSecretBinding:400
  Scenario: A malformed reference is refused, and an object together with a declared name
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "vault://payments/db", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/reference"
    And the response matches the documented schema
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1", "declaredName": "SMTP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 400

  @operation:createSecretBinding:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When I send POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecretBinding:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "object": "notes/notebook:nb1" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
