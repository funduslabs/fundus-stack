Feature: Create a client secret or register a public key for a service account
  Admins with `platform.manage_service_accounts` give a service account the
  credentials with which it signs in as an OAuth client: a client secret
  (`client_secret_basic`) or a public key (`private_key_jwt`). The `client_id`
  is the id of the account. A secret is random, shown once and stored only as
  its hash. Two credentials of an account are open at a time, so they can be
  rotated.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"

  @operation:createServiceAccountCredential:201
  @event:platform.service_account_credential.created
  Scenario: An owner creates a secret the service account then signs in with
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account_credential.created"
    And the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "deploy" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 201
    And the response has the header "ETag"
    And the response has the value "/meta/secret"
    And the response value "/data/attributes/kind" is "secret"
    And the response value "/data/attributes/name" is "deploy"
    And the response value "/data/attributes/publicKey" is "null"
    And the response value "/data/relationships/serviceAccount/data/id" is "{robot.id}"
    And the response matches the documented schema
    And I remember the response value "/meta/secret" as "deploy.secret"
    And I remember the response value "/data/id" as "deploy.credentialId"
    And the webhook receiver receives a delivery of "platform.service_account_credential.created" whose "/data/credentialId" is "{deploy.credentialId}"
    And the delivery value "/data/kind" is "secret"
    And the delivery value "/data/serviceAccountId" is "{robot.id}"
    And tenant "acme" stores the client secret of the service account "deploy" only as its hash

  @operation:createServiceAccountCredential:201
  Scenario: An owner registers a public key
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "key", "name": "ci", "publicKey": { "kty": "EC", "crv": "P-256", "x": "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU", "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0", "kid": "ci-key" } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 201
    And the response value "/data/attributes/kind" is "key"
    And the response value "/data/attributes/publicKey/kid" is "ci-key"
    And the response has no value "/meta/secret"
    And the response matches the documented schema

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:400
  Scenario: A key needs its public key
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "key", "name": "ci" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:400
  Scenario: A private key is refused
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "key", "name": "ci", "publicKey": { "kty": "EC", "crv": "P-256", "x": "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU", "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0", "d": "jpsQnnGQmL-YBIffH1136cspYG6-0iY7X1fCE9-E9LI" } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:400
  Scenario: A secret has no public key
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "deploy", "publicKey": { "kty": "EC", "crv": "P-256", "x": "f83OJ3D2xF1Bg8vub9tLe1gHMzV76e8Tus9uPHvRVEU", "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0" } } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:409
  Scenario: A name is used once among the account's credentials
    When "alice" sends GET "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 200
    And I remember the response value "/data/0/attributes/name" as "taken"
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "{taken}" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 409
    And the response is the error "name_taken"
    And the response matches the documented schema

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:409
  Scenario: At most two credentials are open at a time
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "second" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 201
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "third" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 409
    And the response is the error "credential_limit_reached"
    And the response matches the documented schema
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials/{robot.credentialId}" to tenant "acme"
    Then the response status is 204
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "third" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 201

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:400
  Scenario: A name is required
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 400
    And the response is the error "invalid_request"

  @operation:createServiceAccountCredential:403
  @operation:createServiceAccountCredential:201
  Scenario: A member without the permission is refused
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "stolen" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createServiceAccountCredential:403
  @operation:createServiceAccountCredential:201
  Scenario: A service account cannot create credentials for itself
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "more" } } }
      """
    When "robot" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 403
    And the response is the error "permission_missing"
    And the response matches the documented schema

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:401
  Scenario: Without a credential nothing is created
    Given the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "anonymous" } } }
      """
    When I send POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 401

  @operation:createServiceAccountCredential:201 @operation:createServiceAccountCredential:429
  Scenario: Too many requests are limited
    Given "alice" has used up the rate limit
    And the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "again" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to tenant "acme"
    Then the response status is 429
