Feature: Whether to ask for a guided tour
  `GET /auth/me/tour-choice` tells the console whether the signed-in user still
  has to be asked if they want a guided tour, and what they answered. Only the
  owner a demo was made for is asked, never a colleague they invite, and nobody
  of any other tenant.

  @operation:getTourChoice:200
  Scenario: The owner of a demo is asked until they answer, a colleague never
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the organization "tryout" has the member "bob"
    And the organization "tryout" has the owner "carl"
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 200
    And the response matches the documented schema
    And the response value "/data/type" is "tour-choices"
    And the response value "/data/id" is "{alice.id}"
    And the response value "/data/attributes/isAsked" is "true"
    And the response has no value "/data/attributes/choice"
    And the response has the header "ETag"
    When "bob" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/id" is "{bob.id}"
    And the response value "/data/attributes/isAsked" is "false"
    And the response has no value "/data/attributes/choice"
    # Also a colleague who becomes a further owner.
    When "carl" sends GET "/api/platform/v1/auth/me/tour-choice?fields[tour-choices]=isAsked" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/isAsked" is "false"

  @operation:getTourChoice:200
  Scenario: Nobody of a tenant that is no demo is asked
    Given an organization "acme" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isAsked" is "false"
    And the response has no value "/data/attributes/choice"

  @replica @operation:getTourChoice:200
  Scenario: The person a demo is handed over to is asked
    Given the platform has a service for demos below the domain "demos.test:{servicePort}" and its operators at "ops-{scenario}.demos.test:{servicePort}"
    And the service for demos created the demo "acme" with the invented owner "ida"
    And the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/auth/me/tour-choice" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/isAsked" is "false"
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isAsked" is "true"

  @operation:getTourChoice:401
  Scenario: Without a credential nothing is said
    Given an organization "acme" with the owner "alice"
    When I send GET "/api/platform/v1/auth/me/tour-choice" to tenant "acme"
    Then the response status is 401
    And the response is the error "unauthenticated"
    And the response matches the documented schema

  @operation:getTourChoice:404
  Scenario: A host without a tenant is not found
    Given an organization "acme" with the owner "alice"
    And the request header "Host" is "nobody-{scenario}.platform.test"
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice"
    Then the response status is 404
    And the response matches the documented schema

  @operation:getTourChoice:429
  Scenario: Too many requests are limited
    Given an organization "acme" with the owner "alice"
    And "alice" has used up the rate limit
    When "alice" sends GET "/api/platform/v1/auth/me/tour-choice" to tenant "acme"
    Then the response status is 429
    And the response matches the documented schema
