Feature: A suspended tenant serves nothing
  While an operator has suspended a tenant, its origin answers `404` to
  every request: the API, sign-in and the proxy; products get no
  credential for it. Reactivating restores everything.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "suspendedEtag"

  Scenario: The API and the proxy of a suspended tenant are not found
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 404
    When "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 404
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}", "principalType": "user" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 404

  Scenario: Products get no credential for a suspended tenant
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response is the OAuth error "invalid_target"

  Scenario: Reactivating restores the tenant
    Given the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "active" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
