Feature: When a demo was handed over and how many people it has had
  A service of the installation may treat a demo differently after a time or a
  number of people. So the demo mode says when the demo was handed over, which
  no new end date and no reactivation changes, and how many real people ever
  got an account in it, which never falls. Only a number is kept: somebody who
  is deleted and comes back counts again.

  @replica @operation:getDemoMode:200
  Scenario: The hand-over keeps its time through an extension, a reactivation, a repeated hand-over and a new end from an operator
    Given the platform has a service for demos
    And "olga" is signed in as an operator
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos ended the filling of "acme"
    And the product "notes" holds a credential for "acme"
    # Only invented people are in it, and nobody has it yet.
    When "notes" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response has no value "/data/attributes/handedOverAt"
    And the response value "/data/attributes/peopleCount" is "0"
    And the response matches the documented schema
    Given the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/attributes/peopleCount" is "1"
    And I remember the response value "/data/attributes/handedOverAt" as "handedOverAt"
    # The extension.
    When the service for demos changes "acme" to '{ "expiresAt": "2099-06-01T00:00:00.000Z" }'
    Then the response status is 200
    # A new process repeats the hand-over.
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response value "/data/attributes/handedOverAt" is "{handedOverAt}"
    And the response value "/data/attributes/peopleCount" is "1"
    # The end and the reactivation.
    When the service for demos changes "acme" to '{ "status": "deletion_due" }'
    Then the response status is 200
    When the service for demos changes "acme" to '{ "status": "suspended" }'
    Then the response status is 200
    When the service for demos changes "acme" to '{ "status": "active", "expiresAt": "2099-07-01T00:00:00.000Z" }'
    Then the response status is 200
    # A new end from the console.
    Given "olga" sends GET "/api/platform/v1/tenants/{acme.id}"
    And I remember the response header "ETag" as "etag"
    And the request header "If-Match" is "{etag}"
    And the request body is:
      """
      { "data": { "type": "tenants", "id": "{acme.id}", "attributes": { "expiresAt": "2099-12-01T00:00:00.000Z" } } }
      """
    When "olga" sends PATCH "/api/platform/v1/tenants/{acme.id}"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/handedOverAt" is "{handedOverAt}"
    And the response value "/data/attributes/peopleCount" is "1"
    # An invented person nobody can sign in as does not count, a real one does.
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivo.{scenario}@example.com", "displayName": "Ivo Example" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When "paula" sends POST "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 201
    Given "paula" created the users "carl" in "acme"
    When "paula" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response value "/data/attributes/peopleCount" is "2"

  @operation:getDemoMode:200
  Scenario: Ten people, the eleventh, and a deleted person who comes back
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "bob"
    And "bob" created the users "p2, p3, p4, p5, p6, p7, p8, p9" in "tryout"
    And the organization "tryout" has the member "p10"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "10"
    And the response has the value "/data/attributes/handedOverAt"
    # An address that has an account already adds nobody.
    Given the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "{p10.email}", "displayName": "Again" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/users" to tenant "tryout"
    Then the response status is 409
    Given "bob" deleted the user "p9" in "tryout"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "10"
    Given "bob" created the users "p9" in "tryout"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "11"
    Given "bob" deleted the user "p8" in "tryout"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/peopleCount" is "11"

  @operation:getDemoMode:200
  Scenario: The platform says neither for a tenant that is no demo
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"
    When "bob" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "false"
    And the response has no value "/data/attributes/handedOverAt"
    And the response has no value "/data/attributes/peopleCount"
