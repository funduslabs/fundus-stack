Feature: Events about the work of operators reach only internal subscribers
  Events about the work of operators go only to the internal subscribers of
  the installation: every event an operator caused, also one a product
  publishes, the platform's events of tenants (`platform.tenant.*`) and the
  events of the operators' own sessions, sign-ins, authenticator apps and
  recovery codes. No
  subscription of a tenant receives them, whatever its event types, and no
  event stream. The one exception is `platform.tenant.owner_access_reset`,
  which the tenant sees as well. The test subscriber `service-operator`
  subscribes to `platform.tenant.*` and the operators' own events.

  Background:
    Given "olga" is signed in as an operator
    And an organization "acme" with the owner "alice"

  Scenario: An operator suspends a tenant: an internal subscriber gets the event, the tenant's subscription and stream do not
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And "alice" opens the event stream of tenant "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "status": "suspended" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/status" is "suspended"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the internal subscriber delivery value "/actor/type" is "operator"
    And the webhook receiver receives no delivery of "platform.tenant.updated"
    And "alice" receives no event "platform.tenant.updated"

  Scenario: An open stream and a subscription to platform.* stay without the events of operators
    Given "alice" subscribed the webhook receiver of tenant "acme" to "platform.*"
    And "alice" opens the event stream of tenant "acme"
    And "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "name": "Acme Corporation" } } }
      """
    And "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    And the response status is 200
    # The team's event comes after the rename's, so the stream had its turn to get the rename.
    When "alice" created the team "crew" in "acme"
    Then "alice" receives the event "platform.team.created"
    And "alice" receives no event "platform.tenant.updated"
    And the webhook receiver receives a delivery of "platform.team.created"
    And the webhook receiver receives no delivery of "platform.tenant.updated"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.updated" whose "/data/changed/0" is "name"

  Scenario: The reset of the owner's access reaches the internal subscribers and the tenant
    Given "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And the request body is:
      """
      { "data": { "type": "owner-access-resets", "attributes": { "email": "{alice.email}", "reason": "Ticket 4711: phone lost" } } }
      """
    When "olga" sends POST "/api/platform/v1/tenants/{acme.id}/reset-owner-access"
    Then the response status is 200
    And the internal subscriber "service-operator" receives a signed delivery of "platform.tenant.owner_access_reset" whose "/data/userId" is "{alice.id}"
    And the internal subscriber delivery value "/tenantId" is "{acme.id}"
    And the webhook receiver receives a delivery of "platform.tenant.owner_access_reset" whose "/data/userId" is "{alice.id}"
    And the delivery value "/actor/type" is "operator"
    And the webhook receiver receives no delivery of "platform.session.revoked"

  @event:platform.operator_session.created
  Scenario: An internal subscriber receives the sign-in of an operator
    Then the internal subscriber "service-operator" receives a signed delivery of "platform.operator_session.created" whose "/actor/id" is "{olga.operatorId}"
    And the internal subscriber delivery value "/tenantId" is "00000000-0000-7000-8000-000000000000"

  Scenario: An event a product publishes for an operator reaches no subscription and no stream of the tenant
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" holds a credential for "acme"
    And "alice" subscribed the webhook receiver of tenant "acme" to "*"
    And "alice" opens the event stream of tenant "acme"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "operator-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.archived", "actor": { "type": "operator", "id": "{olga.operatorId}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    And "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    And the response status is 201
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request header "Idempotency-Key" is "user-{scenario}"
    And the request body is:
      """
      { "data": { "type": "events", "attributes": { "type": "notes.notebook.created", "actor": { "type": "user", "id": "{alice.id}" }, "occurredAt": "2026-11-30T10:00:00.000Z", "data": { "notebookId": "01900000-001e-7310-8000-000000000000" }, "audience": [ { "kind": "tenant" } ] } } }
      """
    When "notes" sends POST "/api/platform/v1/events" to tenant "acme"
    Then the response status is 201
    And "alice" receives the event "notes.notebook.created"
    And the webhook receiver receives a delivery of "notes.notebook.created"
    And "alice" receives no event "notes.notebook.archived"
    And the webhook receiver receives no delivery of "notes.notebook.archived"

  @event:platform.operator_mfa_factor.created @event:platform.operator_mfa_factor.deleted
  @event:platform.operator_mfa_factor.activated @event:platform.operator_recovery_codes.generated
  Scenario: An internal subscriber receives the authenticator app an operator enrols, replaces and activates
    Given "oscar" is an operator
    And I started an operator sign-in of "oscar"
    And I verified the emailed code of the operator "oscar"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    And the request body is:
      """
      { "data": { "type": "mfa-factors", "attributes": { "name": "Phone" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/enroll-mfa"
    And I remember the response value "/meta/credential" as "secret"
    And I remember the authenticator code for "{secret}" as "code"
    And the request body is:
      """
      { "data": { "type": "mfa-codes", "attributes": { "code": "{code}" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-mfa"
    Then the response status is 200
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_mfa_factor.deleted" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_mfa_factor.created" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_mfa_factor.activated" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_recovery_codes.generated" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"

  @event:platform.operator_sign_in.failed
  Scenario: An internal subscriber receives the failed sign-in of an operator
    Given "oscar" is an operator
    And I started an operator sign-in of "oscar"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000000" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000001" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000002" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000003" } } }
      """
    And I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    And the request body is:
      """
      { "data": { "type": "sign-in-codes", "attributes": { "code": "000004" } } }
      """
    When I send POST "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code"
    Then the response status is 422
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_sign_in.failed" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"

  @event:platform.operator_session.revoked
  Scenario: An internal subscriber receives the sign-out of an operator
    When "olga" sends DELETE "/api/platform/v1/auth/sessions/current"
    Then the response status is 204
    And the internal subscriber "service-operator" receives a signed delivery of "platform.operator_session.revoked" whose "/tenantId" is "00000000-0000-7000-8000-000000000000"
