@replica
Feature: A demo from its creation to the use by the prospect
  What the other features of this folder prove one by one, in one demo below
  the domain of the demos: the service creates and fills it, ends the filling
  and hands it over, and the prospect works in it, while an organization next
  to it notices nothing.

  Scenario: The prospect gets a filled demo on the domain of the demos, with what is off in demos switched off
    Given the platform has a service for demos below the domain "demos.test:{servicePort}" and its operators at "ops-{scenario}.demos.test:{servicePort}"
    And an organization "customer" with the owner "carl"
    And the service for demos created the demo "acme" with the invented owner "ida"
    # The filling: features that are off later still work, what could act later is refused.
    And the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/demo-mode" to the internal address
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "false"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "users", "attributes": { "email": "ivo.{scenario}@example.com", "displayName": "Ivo Example" } }, "meta": { "shouldSendWelcomeEmail": false } }
      """
    When a service sends POST "/api/platform/v1/organization/users" to the internal address
    Then the response status is 201
    And I remember the response value "/data/id" as "ivo.id"
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "teams", "attributes": { "name": "Example Sales" } } }
      """
    When a service sends POST "/api/platform/v1/organization/teams" to the internal address
    Then the response status is 201
    Given the service for demos acts as "ida" in "acme"
    And the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "https://hooks.example.com/own", "eventTypes": ["*"] } } }
      """
    When a service sends POST "/api/platform/v1/webhook-subscriptions" to the internal address
    Then the response status is 409
    # The filling sets the logo as the invented owner, with no right of its own.
    Given the service for demos acts as "ida" in "acme"
    When a service sends GET "/api/platform/v1/organization/logo" to the internal address
    Then the response status is 200
    And I remember the response header "ETag" as "logoEtag"
    Given the service for demos acts as "ida" in "acme"
    And the request header "If-Match" is "{logoEtag}"
    And the request body sets the logo of "acme" to the file "square.png"
    When a service sends PATCH "/api/platform/v1/organization/logo" to the internal address
    Then the response status is 200
    # The hand-over.
    Given the service for demos ended the filling of "acme"
    And the filling of "acme" ended long enough ago to hand it over
    When the service for demos hands "acme" over to "paula"
    Then the response status is 200
    And the response value "/data/attributes/host" is "acme-{scenario}.demos.test:{servicePort}"
    # The prospect signs in at the address of the demo and finds what was filled in.
    Given "paula" signs in to "acme" again
    When "paula" sends GET "/api/platform/v1/organization/users" to tenant "acme"
    Then the response status is 200
    And the response contains "Ivo Example"
    When "paula" sends GET "/api/platform/v1/organization/teams" to tenant "acme"
    Then the response status is 200
    And the response contains "Example Sales"
    When "paula" sends GET "/api/platform/v1/organization/logo" to tenant "acme"
    Then the logo is a PNG of 128 × 128 pixels without metadata
    # It is no system of their own, so the owner may change it like in every organization.
    Given I remember the response header "ETag" as "logoEtag"
    And the request header "If-Match" is "{logoEtag}"
    And the request body sets the logo of "acme" to the file "white.png"
    When "paula" sends PATCH "/api/platform/v1/organization/logo" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/background" is "dark"
    # The product of the demo works.
    When "paula" sends GET "/api/notes/items" to tenant "acme"
    Then the response status is 200
    # Own systems are off, for the owner too, and the platform says so.
    When "paula" sends GET "/api/platform/v1/organization/demo-mode" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response contains "platform.add_webhooks"
    And the response contains "notes.import_files"
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "https://hooks.example.com/own", "eventTypes": ["*"] } } }
      """
    When "paula" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "acme"
    Then the response status is 403
    And the response is the error "feature_off_in_demo"
    # The owner invites a colleague, whose mail leads to the domain of the demos.
    Given the request body is:
      """
      { "data": { "type": "invitations", "attributes": { "email": "colleague.{scenario}@mail.test" } } }
      """
    When "paula" sends POST "/api/platform/v1/organization/invitations" to tenant "acme"
    Then the response status is 201
    And "colleague" receives a mail with the subject "You are invited to acme"
    And the mail contains "http://acme-{scenario}.demos.test:{servicePort}/invitations/accept#token="
    # Nobody else acts in it any more.
    When the service for demos asks for a JWT of "ida" in "acme" for "platform"
    Then the response status is 400
    And the response is the OAuth error "invalid_grant"
    # The customer next to it: another domain, no demo mode, every feature, and no way in for the prospect.
    When "carl" sends GET "/api/platform/v1/organization/demo-mode" to tenant "customer"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "false"
    Given the request body is:
      """
      { "data": { "type": "webhook-subscriptions", "attributes": { "url": "https://hooks.example.com/own", "eventTypes": ["*"] } } }
      """
    When "carl" sends POST "/api/platform/v1/webhook-subscriptions" to tenant "customer"
    Then the response status is 201
    Given "paula" takes the cookies of tenant "acme" to tenant "customer"
    When "paula" sends GET "/api/platform/v1/auth/me" to tenant "customer"
    Then the response status is 401
