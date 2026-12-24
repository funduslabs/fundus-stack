Feature: The database holds the limits of a demo that is filled
  No API gives anybody a session, a grant or a delegation in a demo that is
  being filled, so these scenarios write such rows themselves and show that the
  hand-over ends them all the same. The table of the tenants refuses what no
  code may do: another phase for a customer, and a way back for a demo.

  @replica
  Scenario: The hand-over ends every session, grant, token and delegation it finds
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos ended the filling of "acme"
    And the database has a session, a consent, a grant with a token and a delegation of "ida" in "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    And the database has no open session, consent, grant, token or delegation in "acme"

  @replica
  Scenario: A filler whose deletion was given up holds up the hand-over until the end of the filling is repeated
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos ended the filling of "acme"
    # As if every attempt to delete it had failed: nothing waits in the outbox any more.
    And SpiceDB still has the relationship "tenant:{acme.id}#filler@service_account:demo"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 409
    And the response is the error "conflict"
    When the service for demos changes "acme" to '{ "phase": "closing" }'
    Then the response status is 200
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200

  @replica
  Scenario: A client secret that is being created while the filling ends is refused
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "service-accounts", "attributes": { "name": "robot" }, "relationships": { "owner": { "data": { "type": "users", "id": "{ida.id}" } } } } }
      """
    And a service sends POST "/api/platform/v1/organization/service-accounts" to the internal address
    And the response status is 201
    And I remember the response value "/data/id" as "robot.id"
    And the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "service-account-credentials", "attributes": { "kind": "secret", "name": "robot" } } }
      """
    When the filling of "acme" ends while a service sends POST "/api/platform/v1/organization/service-accounts/{robot.id}/service-account-credentials" to the internal address
    Then the response status is 409
    And the response is the error "conflict"
    And the database has no open credential in "acme"

  @replica
  Scenario: An identity provider of the demo signs in no invented person either
    Given the platform has a service for demos
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    And the service for demos hands "acme" over to "paula"
    And the response status is 200
    And "paula" signs in to "acme" again
    # Nobody can add a provider to a demo, so the tenant is none while the scenario does.
    And the database says that "acme" is no demo
    And "paula" added the test identity provider "Invented" to "acme" for the email domain "example.com"
    And "paula" added the test identity provider "Real" to "acme" for the email domain "mail.test"
    And the database says that "acme" is a handed over demo again
    And I start a single sign-on with "Invented" to tenant "acme"
    When I come back from the identity provider as "sso-ida" with the claims:
      | email          | {ida.email} |
      | email_verified | true        |
    Then the response status is 302
    And the redirect parameter "error" is "sso_failed"
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 401
    # The same way works for a real person.
    Given I start a single sign-on with "Real" to tenant "acme"
    When I come back from the identity provider as "sso-paula" with the claims:
      | email          | {paula.email} |
      | email_verified | true          |
    Then the response status is 302
    When I send GET "/api/platform/v1/auth/sessions/current" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/email" is "{paula.email}"

  Scenario: The table refuses every phase but the next one, and any for a customer
    Given an organization "customer" with the owner "alice"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z"
    Then the database refuses to set "phase = 'filling'" for tenant "customer" with "tenancy_tenant_phase_forward"
    And the database refuses to set "phase = 'closing', closed_at = now()" for tenant "customer" with "tenancy_tenant_phase_forward"
    And the database refuses to set "phase = 'filling'" for tenant "tryout" with "tenancy_tenant_phase_forward"
    And the database refuses to set "closed_at = now()" for tenant "tryout" with "tenancy_tenant_phase_forward"
    And the database refuses to set "example_owner_id = id" for tenant "tryout" with "tenancy_tenant_example_owner"
    And the database refuses to insert a tenant that is no demo in the phase "filling"
