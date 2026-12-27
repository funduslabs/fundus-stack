@replica
Feature: Modules of the installation that belong to no product
  `platform.modules` lists modules of the user interface without a product,
  such as an extension module without a service. Every tenant has them,
  without an operator enabling them: in the module list after the modules of
  the products and before the customer modules, and in the answer to the
  gateway, whose module proxy serves their files.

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

  Scenario Outline: A setting that cannot work stops the start (<case>)
    When the service is started with the setting "platform.modules" set to the JSON '<modules>'
    Then the service did not start
    And its log says "<message>"

    Examples:
      | case                  | modules                                                                                                                                    | message                                              |
      | the slug of a product | [{ "slug": "notes", "name": "Notes", "url": "https://notes:8080" }]                                                                        | platform.modules: notes is the slug of a product     |
      | the platform itself   | [{ "slug": "platform", "name": "Platform", "url": "https://platform:8080" }]                                                               | The slug platform is the platform's own              |
      | a customer module     | [{ "slug": "x-orders", "name": "Orders", "url": "https://orders:8080" }]                                                                   | Slugs that start with x- are those of customer       |
      | the same slug twice   | [{ "slug": "handbook", "name": "One", "url": "https://one:8080" }, { "slug": "handbook", "name": "Two", "url": "https://two:8080" }]       | Every module slug may appear once                    |
