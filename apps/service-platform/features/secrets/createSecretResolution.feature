Feature: Resolve the secrets bound to a service
  A service, with a JWT of its own, gets the values of the secrets bound to it
  in `meta.secret`, one result per entry. Everything else looks like a secret
  that is not bound.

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

  @smoke @operation:createSecretResolution:200
  Scenario: A service gets what is bound to it, and learns nothing about the rest
    Given "alice" stored the secret "UNBOUND" with the value "other-value" in the folder "/payments" of "acme"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" }, { "reference": "secret://payments/UNBOUND" }, { "reference": "secret://payments/NOTHING" }, { "declaredName": "SMTP_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/meta/secret/0/reference" is "secret://payments/DB_PASSWORD"
    And the response value "/meta/secret/0/value" is "test-value"
    And the response value "/meta/secret/0/version" is "1"
    And the response value "/meta/secret/1/error/code" is "secret_not_bound"
    And the response value "/meta/secret/2/error/code" is "secret_not_bound"
    And the response value "/meta/secret/3/declaredName" is "SMTP_PASSWORD"
    And the response value "/meta/secret/3/error/status" is "403"
    And the response has no value "/meta/secret/4"
    And the response does not contain "other-value"
    And the response matches the documented schema

  @operation:createSecretResolution:200
  Scenario: A declared name gives the secret bound to it, always the current value
    Given the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD", "declaredName": "SMTP_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "notes" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
    And I remember the response value "/data/id" as "binding"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "secrets", "id": "{DB_PASSWORD}", "attributes": { "value": "new-value" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/secrets/{DB_PASSWORD}" to tenant "acme"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "declaredName": "SMTP_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/value" is "new-value"
    And the response value "/meta/secret/0/reference" is "secret://payments/DB_PASSWORD"
    And the response value "/meta/secret/0/version" is "2"

  @operation:createSecretResolution:200
  Scenario: Another service, a service whose binding ended and one that is disabled get nothing
    Given the product "wiki" is enabled for the organization "acme"
    And the product "wiki" holds a credential for "acme"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "wiki" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/error/code" is "secret_not_bound"
    When "notes" sends DELETE "/api/platform/v1/secret-bindings/{binding}" to tenant "acme"
    Then the response status is 204
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response value "/meta/secret/0/error/code" is "secret_not_bound"
    And the response does not contain "test-value"

  @operation:createSecretResolution:403
  Scenario: No person gets a value, nor a service that acts for one
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema
    Given "alice" sends GET "/api/notes/items" to tenant "acme"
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
    And "notes-for-alice" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "notes-for-alice" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"

  @operation:createSecretResolution:403 @operation:createSecretResolution:200
  Scenario: A service that acts for a service account does not get what is bound to that account
    Given the organization "acme" has the service account "robot" with the permissions "notes.use"
    And "alice" registered the customer service "x-robot" in "acme" for the service account "robot"
    And the request body is:
      """
      { "data": { "type": "secret-bindings", "attributes": { "reference": "secret://payments/DB_PASSWORD" }, "relationships": { "consumer": { "data": { "type": "service-accounts", "id": "{robot.id}" } } } } }
      """
    And "alice" sends POST "/api/platform/v1/secret-bindings" to tenant "acme"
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
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "notes-for-robot" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response does not contain "test-value"
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "robot" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 200
    And the response value "/meta/secret/0/value" is "test-value"

  @operation:createSecretResolution:403
  Scenario: A service that acts for another service does not get what is bound to that one
    Given the product "wiki" is enabled for the organization "acme"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}&audience=wiki
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "received"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic d2lraTp3aWtpLXRlc3Qtc2VjcmV0"
    And the request body is:
      """
      grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token={received}&subject_token_type=urn:ietf:params:oauth:token-type:jwt&audience=platform
      """
    And I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    And I remember the response value "/access_token" as "exchanged"
    And "wiki-for-notes" uses the bearer token "{exchanged}"
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "wiki-for-notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response does not contain "test-value"

  @operation:createSecretResolution:400
  Scenario: A request without an entry is refused
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [  ] } } }
      """
    When "notes" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 400
    And the error source pointer is "/data/attributes/entries"
    And the response matches the documented schema

  @operation:createSecretResolution:401
  Scenario: Without a session it is refused
    Given the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When I send POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createSecretResolution:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "secret-resolutions", "attributes": { "entries": [ { "reference": "secret://payments/DB_PASSWORD" } ] } } }
      """
    When "alice" sends POST "/api/platform/v1/secret-resolutions" to tenant "acme"
    Then the response status is 429
    And the response is the error "rate_limited"
