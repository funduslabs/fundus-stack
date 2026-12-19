Feature: A suspended tenant serves nothing
  While an operator has suspended a tenant, the gateway answers `403` at its
  address to every request: below `/api/` with the error `tenant_suspended`
  (the API, sign-in and the proxy), everywhere else with a page that asks
  people to contact us. Products get no credential for it. Suspending ends its sessions, the client secrets and keys of its service
  accounts and its OAuth authorisations, so nobody comes back to them when an operator reactivates
  the tenant; people sign in again.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"
    And the product "notes" is enabled for the organization "acme"
    And the organization "acme" has the service account "robot" with the permissions "platform.view_directory"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "suspendedEtag"

  Scenario: The API and the proxy of a suspended tenant answer that it is suspended
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    When "alice" sends GET "/api/notes/notebooks" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"
    And the stub product received no request for "/notes/notebooks"
    Given the request body is:
      """
      { "data": { "type": "sign-ins", "attributes": { "email": "{alice.email}", "principalType": "user" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins" to tenant "acme"
    Then the response status is 403
    And the response is the error "tenant_suspended"

  Scenario: Every page of a suspended tenant asks people to contact us
    When "alice" sends GET "/" to tenant "acme"
    Then the response status is 403
    And the response header "Content-Type" is "text/html; charset=utf-8"
    When I send GET "/.well-known/oauth-authorization-server" to tenant "acme"
    Then the response status is 403
    And the response header "Content-Type" is "text/html; charset=utf-8"

  Scenario: Products get no credential for a suspended tenant
    Given the request header "Content-Type" is "application/x-www-form-urlencoded"
    And the request header "Authorization" is "Basic bm90ZXM6bm90ZXMtdGVzdC1zZWNyZXQ="
    And the request body is:
      """
      grant_type=client_credentials&resource=urn:fundus:tenant:{acme.id}
      """
    When I send POST "/api/platform/v1/auth/oauth/token"
    Then the response is the OAuth error "invalid_target"

  Scenario: Reactivating restores the tenant but not its sessions and credentials
    # The internal subscribers get an event after the reactions to it, which end the sessions and credentials.
    Given the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    And the request header "If-Match" is "{suspendedEtag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "active" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 401
    When "robot" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 401
    Given "alice" signs in to "acme" again
    When "alice" sends GET "/api/platform/v1/auth/me" to tenant "acme"
    Then the response status is 200
