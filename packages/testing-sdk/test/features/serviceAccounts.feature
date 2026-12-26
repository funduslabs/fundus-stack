Feature: The fake platform serves service accounts and the certificate authority of an organization
  A product creates a service account for a user with the user's exchanged
  JWT, as on the platform: the user needs the permissions of the platform and
  every permission given. The account signs in with its secret and calls the
  product through the proxy until the secret is revoked or the account deleted.

  Background:
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is enabled for the organization "globex"
    And "alice" is a user of "acme"
    And "alice" holds the permission "platform.manage_service_accounts"
    And "alice" holds the permission "platform.manage_access"
    And "alice" holds the permission "platform.view_directory"
    And "alice" holds the permission "notes.use"

  Scenario: A service account signs in with its secret until the secret is revoked
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    Then the response status is 201
    And the response has the header "etag"
    And the response value "/data/relationships/owner/data/id" is "{alice}"
    And I remember the response value "/data/id" as "robot"
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/relationships/permissions" on the platform with the JWT of "alice" and:
      """
      {"data": [{"type": "permissions", "id": "notes.use"}]}
      """
    Then the response status is 204
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-account-credentials", "attributes": {"kind": "secret", "name": "first"}}}
      """
    Then the response status is 201
    And the response has no value "/data/attributes/secret"
    And I remember the response value "/meta/credential" as "secret"
    And I remember the response value "/data/id" as "credential"
    When "robot" of "acme" signs in with the client id "{robot}" and the secret "{secret}"
    Then the response status is 200
    When "robot" calls GET "/me" on "notes"
    Then the response status is 200
    When the product calls DELETE "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials/{credential}" on the platform with the JWT of "alice"
    Then the response status is 204
    When "robot" calls GET "/me" on "notes"
    Then the response status is 401
    When "robot" of "acme" signs in with the client id "{robot}" and the secret "{secret}"
    Then the response status is 401

  Scenario: Deleting a service account needs its ETag and ends its sign-in
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    And I remember the response value "/data/id" as "robot"
    And I remember the response header "etag" as "etag"
    And the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-account-credentials", "attributes": {"kind": "secret", "name": "first"}}}
      """
    And I remember the response value "/meta/credential" as "secret"
    When the product calls DELETE "/api/platform/v1/organization/service-accounts/{robot}" on the platform with the JWT of "alice"
    Then the response status is 428
    When the product calls DELETE "/api/platform/v1/organization/service-accounts/{robot}" on the platform with the JWT of "alice" and the If-Match "\"other\""
    Then the response status is 412
    When the product calls GET "/api/platform/v1/organization/service-accounts/{robot}" on the platform with the JWT of "alice"
    Then the response status is 200
    And the response header "etag" is "{etag}"
    When the product calls DELETE "/api/platform/v1/organization/service-accounts/{robot}" on the platform with the JWT of "alice" and the If-Match "{etag}"
    Then the response status is 204
    And "acme" has 0 service accounts
    When "robot" of "acme" signs in with the client id "{robot}" and the secret "{secret}"
    Then the response status is 401

  Scenario: Only the permissions the user holds can be given, and only two secrets are open
    Given "bob" is a user of "acme"
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "bob" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{bob}"}}}}}
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_missing"
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform for "acme" with:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    Then the response status is 403
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    And I remember the response value "/data/id" as "robot"
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    Then the response status is 409
    And the response value "/errors/0/code" is "name_taken"
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/relationships/permissions" on the platform with the JWT of "alice" and:
      """
      {"data": [{"type": "permissions", "id": "notes.manage"}]}
      """
    Then the response status is 403
    And the response value "/errors/0/code" is "permission_not_held"
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/relationships/permissions" on the platform with the JWT of "alice" and:
      """
      {"data": [{"type": "permissions", "id": "notes.unknown"}]}
      """
    Then the response status is 422
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-account-credentials", "attributes": {"kind": "secret", "name": "first"}}}
      """
    And the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-account-credentials", "attributes": {"kind": "secret", "name": "second"}}}
      """
    Then the response status is 201
    When the product calls POST "/api/platform/v1/organization/service-accounts/{robot}/service-account-credentials" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-account-credentials", "attributes": {"kind": "secret", "name": "third"}}}
      """
    Then the response status is 409
    And the response value "/errors/0/code" is "credential_limit_reached"

  Scenario: A service account of another organization is not found
    Given "gina" is a user of "globex"
    And "gina" holds the permission "platform.view_directory"
    When the product calls POST "/api/platform/v1/organization/service-accounts" on the platform with the JWT of "alice" and:
      """
      {"data": {"type": "service-accounts", "attributes": {"name": "robot"}, "relationships": {"owner": {"data": {"type": "users", "id": "{alice}"}}}}}
      """
    And I remember the response value "/data/id" as "robot"
    When the product calls GET "/api/platform/v1/organization/service-accounts/{robot}" on the platform with the JWT of "gina"
    Then the response status is 404

  Scenario: Each organization has its own certificate authority
    Given "gina" is a user of "globex"
    And "gina" holds the permission "platform.view_directory"
    When the product calls GET "/api/platform/v1/organization/certificate-authority" on the platform with the JWT of "alice"
    Then the response status is 200
    And the response holds the certificate authority of "acme"
    When the product calls GET "/api/platform/v1/organization/certificate-authority" on the platform with the JWT of "gina"
    Then the response holds the certificate authority of "globex"
    When the product calls GET "/api/platform/v1/organization/certificate-authority" on the platform for "acme"
    Then the response status is 403
