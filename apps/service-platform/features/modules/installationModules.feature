@replica
Feature: Modules of the installation that belong to no product
  `platform.modules` lists modules of the user interface without a product,
  such as an extension module without a service. Every tenant has them,
  without an operator enabling them: in the module list after the modules of
  the products and before the customer modules, and in the answer to the
  proxy, whose module proxy serves their files. A module can have a service
  of its own (`origin`), which every tenant reaches at `/api/<slug>/…`.

  @operation:listModules:200
  Scenario: Every organization has the module, after the modules of its products and before its own
    Given an organization "acme" with the owner "alice"
    And an organization "globex" with the owner "gary"
    And the product "notes" is enabled for the organization "acme"
    And the request body is:
      """
      { "data": { "type": "customer-modules", "attributes": { "slug": "x-orders", "name": "Orders", "url": "https://orders.acme.example.com" } } }
      """
    And "alice" sends POST "/api/platform/v1/organization/customer-modules" to tenant "acme"
    And the service runs with the setting "platform.modules" set to the JSON '[{ "slug": "handbook", "name": "Handbook", "description": "Pages about this installation.", "url": "https://handbook.test:8080" }]'
    When "alice" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response lists the resources "notes,handbook,x-orders" in this order
    And the response value "/data/1/attributes/name" is "Handbook"
    And the response value "/data/1/attributes/description" is "Pages about this installation."
    And the response value "/data/1/attributes/source" is "installation"
    And the response has no value "/data/1/attributes/url"
    And the response matches the documented schema
    When "gary" sends GET "/api/platform/v1/organization/modules" to tenant "globex"
    Then the response lists the resources "handbook" in this order
    # It is no product: nobody enables it, and no list of products names it.
    When "alice" sends GET "/api/platform/v1/organization/products/handbook" to tenant "acme"
    Then the response status is 404

  Scenario: The users of every organization reach the service of a module, with a JWT for that service alone
    Given an organization "acme" with the owner "alice"
    And the platform has the module "handbook" with a service of its own and the module "glossary" without one
    When "alice" sends GET "/api/handbook/v1/pages?after=abc" to tenant "acme"
    Then the response status is 200
    And the stub product received GET "/handbook/v1/pages?after=abc" with a valid platform JWT
    And the platform JWT claim "aud" is "handbook"
    And the platform JWT claim "tenantId" is "{acme.id}"
    And the stub product request has no header "cookie"
    # Without a session nobody reaches it, and a module without a service has no operations.
    When I send GET "/api/handbook/v1/secret" to tenant "acme"
    Then the response status is 401
    And the stub product received no request for "/handbook/v1/secret"
    When "alice" sends GET "/api/glossary/v1/pages" to tenant "acme"
    Then the response status is 404
    # It has no proxy routes.
    When "alice" sends GET "/api/handbook/v1/proxy/crm/items" to tenant "acme"
    Then the response status is 404
    # The address of the service is not for the browser.
    When "alice" sends GET "/api/platform/v1/organization/modules" to tenant "acme"
    Then the response has no value "/data/0/attributes/origin"

  Scenario Outline: A setting that cannot work stops the start (<case>)
    When the service is started with the setting "platform.modules" set to the JSON '<modules>'
    Then the service did not start
    And its log says "<message>"

    Examples:
      | case                  | modules                                                                                                                                    | message                                              |
      | the slug of a product | [{ "slug": "notes", "name": "Notes", "url": "https://notes:8080" }]                                                                        | platform.modules: notes is the slug of a product     |
      | the platform itself   | [{ "slug": "platform", "name": "Platform", "url": "https://platform:8080" }]                                                               | The slug platform is the platform's own              |
      | a customer module     | [{ "slug": "x-orders", "name": "Orders", "url": "https://orders:8080" }]                                                                   | Slugs that start with x- are those of customer       |
      | the slug of a service of the operators | [{ "slug": "operator", "name": "Operator", "url": "https://operator:8080", "origin": "https://operator:3000" }] | platform.modules: operator has a service, and its slug |
      | the same slug twice   | [{ "slug": "handbook", "name": "One", "url": "https://one:8080" }, { "slug": "handbook", "name": "Two", "url": "https://two:8080" }]       | Every module slug may appear once                    |
