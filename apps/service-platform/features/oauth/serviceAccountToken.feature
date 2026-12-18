Feature: Service accounts sign in with client credentials
  A service account of a tenant is an OAuth client: its `client_id` is its id,
  and it authenticates at the token endpoint with a client secret
  (`client_secret_basic`) or a signed assertion (`private_key_jwt`). It gets an
  opaque, short-lived access token without a refresh token, bound to one
  receiver: the platform or a product that the tenant has enabled. Secrets
  and tokens are stored only as hashes. What the token reaches is decided by
  the permissions of the service account. A refused secret, a revoked
  credential and a suspended, expired or deleted service account all fail the
  same way.

  Background:
    Given an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory,notes.use"

  Scenario: A service account gets an access token with its client secret
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response value "/token_type" is "Bearer"
    And the response value "/expires_in" is "60"
    And the response has the value "/access_token"
    And the response has no value "/refresh_token"
    And the response matches the documented schema
    And I remember the response value "/access_token" as "fresh.token"
    And tenant "acme" stores the access token "fresh" only as its hash
    Given "fresh" uses the bearer token "{fresh.token}"
    When "fresh" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200

  Scenario: A service account gets an access token with a signed assertion
    Given "alice" registered a public key for the service account "robot" in "acme"
    And I remember a client assertion of "robot" for tenant "acme" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    And the response has the value "/access_token"
    And the response has no value "/refresh_token"
    And I remember the response value "/access_token" as "signed.token"
    Given "signed" uses the bearer token "{signed.token}"
    When "signed" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200

  Scenario: An assertion is accepted once
    Given "alice" registered a public key for the service account "robot" in "acme"
    And I remember a client assertion of "robot" for tenant "acme" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 200
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: An assertion signed with another key is refused
    Given "alice" registered a public key for the service account "robot" in "acme"
    And I remember a client assertion of "robot" for tenant "acme" with the key "other" as "assertion"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&client_assertion_type=urn:ietf:params:oauth:client-assertion-type:jwt-bearer&client_assertion={assertion}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"
    And the response header "WWW-Authenticate" is "Basic realm=\"fundus\""
    And the response matches the documented schema

  Scenario: A wrong secret is refused
    Given I remember the HTTP Basic credentials of the service account "robot" with the secret "wrong" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: The id of an unknown service account is refused
    Given the request header "Authorization" is "Basic MDE5MDAwMDAtMDAxMi03NzU2LThlNmItNmU2Zjc3NmUwMDAwOnNlY3JldA=="
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: Without a client the request is refused
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    Given the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: A service account of another organization is unknown here
    Given an organization "globex" with the owner "gary"
    And the organization "globex" has the service account "garyBot"
    And I remember the HTTP Basic credentials of the service account "garyBot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: The token of one organization is unknown in another
    Given an organization "globex" with the owner "gary"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "globex"
    Then the response status is 401

  Scenario: A token is bound to one product
    Given the service account "robot" of "acme" got an access token for "notes" as "robotNotes"
    When "robotNotes" sends GET "/api/notes/sync" to tenant "acme"
    Then the response status is 200
    When "robotNotes" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/notes/sync" to tenant "acme"
    Then the response status is 401

  Scenario Outline: A token for <case> is refused
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&audience=<audience>
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"
    And the response matches the documented schema

    Examples:
      | case                                 | audience |
      | a product that is not installed      | crm      |
      | a product the tenant has not enabled | wiki     |

  Scenario: A resource of another tenant is refused
    Given an organization "globex" with the owner "gary"
    And I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{globex.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "invalid_target"

  Scenario: Suspending a service account ends its tokens, secrets and keys at once
    Given "alice" registered a public key for the service account "robot" in "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account_credential.revoked"
    And the request header "If-Match" is "*"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "suspended" } } }
      """
    And the request header "Content-Type" is "application/vnd.api+json"
    When "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 200
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/reason" is "service_account_suspended"
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: Reactivating a service account does not bring its credentials back
    Given the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "suspended" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    And the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "active" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    When 1 seconds pass
    And "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  Scenario: A secret and token created right before the suspension end with it
    The end of the credentials is decided on the database's clock alone, so a
    credential created a moment before the suspension never counts as created
    after it, however the clocks of the replicas and the database differ.
    Given "alice" signed in the service account "robot" in "acme" with a new client secret
    And the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "suspended" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    And the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "status": "active" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    When 1 seconds pass
    And "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  Scenario: An expired service account is refused
    Given I remember the time in 2 seconds as "soon"
    And the request header "If-Match" is "*"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "id": "{robot.id}", "attributes": { "expiresAt": "{soon}" } } }
      """
    And "alice" sends PATCH "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    When 3 seconds pass
    And "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    Given I remember the HTTP Basic credentials of the service account "robot" as "basic"
    And the request header "Authorization" is "{basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 401
    And the response is the OAuth error "invalid_client"

  @event:platform.service_account_credential.revoked
  Scenario: Deleting a service account ends its credentials
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.service_account_credential.revoked"
    And the request header "If-Match" is "*"
    When "alice" sends DELETE "/api/platform/v1/organization/service-accounts/{robot.id}" to tenant "acme"
    Then the response status is 204
    And the webhook receiver receives a delivery of "platform.service_account_credential.revoked" whose "/data/credentialId" is "{robot.credentialId}"
    And the delivery value "/data/reason" is "service_account_deleted"
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401

  Scenario: An application cannot use the grant of a service account
    Given the application "cli" is registered in "acme" with "client_secret_basic"
    And the request header "Authorization" is "Basic {cli.basic}"
    And the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request body is:
      """
      grant_type=client_credentials
      """
    When I send POST "/api/platform/v1/auth/oauth/token" to tenant "acme"
    Then the response status is 400
    And the response is the OAuth error "unauthorized_client"
