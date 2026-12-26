Feature: Report a click on "Talk to us" in a demo
  In place of a feature that is off in demos the user interface offers a link
  to the installation's contact. `POST /organization/demo-contact-requests`
  reports that somebody opened it, and at which feature. It becomes an event
  for the internal subscribers that names no user, and is counted by its feature
  (`fundus_platform_demo_contact_requests_total`), without the demo. Nothing else
  is stored.
  An installation has to switch it on (`platform.demos.shouldReportContact`).

  @replica @operation:createDemoContactRequest:201 @event:platform.demo.contact_requested
  Scenario: A click becomes an event with the feature and without the user
    Given the installation reports clicks on "Talk to us"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response value "/data/attributes/isContactReported" is "true"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 201
    And the response matches the documented schema
    And the response value "/data/type" is "demo-contact-requests"
    And the response value "/data/attributes/feature" is "notes.import_files"
    And the internal subscriber "service-operator" receives a signed delivery of "platform.demo.contact_requested" whose "/data/feature" is "notes.import_files"
    And the internal subscriber delivery value "/tenantId" is "{tryout.id}"
    And the internal subscriber delivery value "/actor" is "{\"type\":\"system\"}"
    And the internal subscriber delivery value "/data" is "{\"feature\":\"notes.import_files\"}"

  @replica @operation:createDemoContactRequest:201 @operation:createDemoContactRequest:429
  Scenario: Many clicks of everybody in the demo together are limited
    Given the installation reports clicks on "Talk to us"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the organization "tryout" has the member "bob"
    And I remember the installation's Prometheus metric "fundus_platform_demo_contact_requests_total" with the labels "feature=platform.add_webhooks" as "webhookClicks"
    And I remember the installation's Prometheus metric "fundus_platform_demo_contact_requests_total" with the labels "feature=platform.store_secrets" as "secretClicks"
    When "alice" reports 10 clicks on "Talk to us" at "platform.add_webhooks" in "tryout"
    Then each of these requests is answered 201
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "platform.add_webhooks" } } }
      """
    When "bob" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 429
    And the response is the error "rate_limited"
    And the response has the header "Retry-After"
    And the response matches the documented schema
    # Counted are the reports that were taken, each at its feature.
    And the installation's Prometheus metric "fundus_platform_demo_contact_requests_total" with the labels "feature=platform.add_webhooks" soon grows by 10 since "webhookClicks"
    And the installation's Prometheus metric "fundus_platform_demo_contact_requests_total" with the labels "feature=platform.store_secrets" soon grows by 0 since "secretClicks"
    And the metric "fundus_platform_demo_contact_requests_total" of the installation has no other label than "feature", one series for each of these features:
      | platform.add_webhooks               |
      | platform.connect_secret_sources     |
      | platform.connect_identity_providers |
      | platform.connect_customer_services  |
      | platform.add_customer_modules       |
      | platform.store_secrets              |
      | notes.import_files                  |

  @replica @operation:createDemoContactRequest:409
  Scenario: A customer reports nothing
    Given the installation reports clicks on "Talk to us"
    And an organization "acme" with the owner "carl"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "platform.add_webhooks" } } }
      """
    When "carl" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "acme"
    Then the response status is 409
    And the response is the error "conflict"
    And the response matches the documented schema
    And the internal subscriber "service-operator" receives no delivery of "platform.demo.contact_requested" for tenant "acme"

  @replica @operation:createDemoContactRequest:422
  Scenario: Only a feature that is off is accepted, so no other text gets in
    Given the installation reports clicks on "Talk to us"
    And a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "import_files" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/feature"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.write" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/feature"
    And the response matches the documented schema
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "Please call me at +49 1234" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 422
    And the response is the error "validation_failed"
    And the error source pointer is "/data/attributes/feature"
    And the response matches the documented schema

  @operation:createDemoContactRequest:400
  Scenario: Nothing else can be sent along
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files", "message": "Call me" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 400
    And the response matches the documented schema

  @operation:createDemoContactRequest:403
  Scenario: A service cannot report a click
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the product "notes" is enabled for the organization "tryout"
    And the product "notes" holds a credential for "tryout"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files" } } }
      """
    When "notes" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 403
    And the response is the error "forbidden"
    And the response matches the documented schema

  @operation:createDemoContactRequest:401
  Scenario: Without a session nothing is reported
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files" } } }
      """
    When I send POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 401
    And the response is the error "unauthenticated"

  @operation:createDemoContactRequest:404
  Scenario: The operator address has no organization
    Given "olga" is signed in as an operator
    And the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files" } } }
      """
    When "olga" sends POST "/api/platform/v1/organization/demo-contact-requests"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:createDemoContactRequest:409 @operation:getDemoMode:200
  Scenario: Without the switch of the installation no demo reports anything
    Given a demo "tryout" that ends at "2099-01-01T00:00:00.000Z" with the owner "alice"
    When "alice" sends GET "/api/platform/v1/organization/demo-mode" to tenant "tryout"
    Then the response status is 200
    And the response value "/data/attributes/isActive" is "true"
    And the response has no value "/data/attributes/isContactReported"
    Given the request header "Content-Type" is "application/vnd.api+json"
    And the request body is:
      """
      { "data": { "type": "demo-contact-requests", "attributes": { "feature": "notes.import_files" } } }
      """
    When "alice" sends POST "/api/platform/v1/organization/demo-contact-requests" to tenant "tryout"
    Then the response status is 409
    And the response is the error "conflict"
    And the internal subscriber "service-operator" receives no delivery of "platform.demo.contact_requested" for tenant "tryout"
