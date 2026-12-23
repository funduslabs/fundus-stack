Feature: List the products of the installation
  Every product configured in fundus.config.yaml is installed; each is
  either enabled for the organization or not. The owner and the admins see
  every product and whether it is enabled, so that they can tell what to
  ask for; everybody else sees only the products they may use (enabled,
  `<slug>.use` held). The registry reads each product's manifest: `available`
  when it fits, `incompatible` when it is invalid (unknown members
  included, such as the members of the earlier format), malformed, larger
  than 256 KiB, needs another platform version or its SpiceDB fragment breaks
  the isolation rules (every permission ends with `& tenant->member`),
  `unreachable` when it has none and it cannot be read or redirects. What the
  host loads comes from the module configuration, not from the products.

  Background:
    Given an organization "acme" with the owner "alice"
    And the organization "acme" has the member "bob"

  @smoke @operation:listProducts:200
  Scenario: The owner lists every configured product by name, none enabled yet
    When "alice" sends GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 200
    And the response lists the resources "bulky,copycat,garbled,legacy,moved,notes,offline,ungated,wiki,wonky,work-log" in this order
    And the response value "/data/5/attributes/name" is "Notes"
    And the response value "/data/5/attributes/description" is "Shared notebooks."
    And the response value "/data/5/attributes/status" is "available"
    And the response value "/data/5/attributes/isOAuthResource" is "true"
    And the response value "/data/5/attributes/isEnabled" is "false"
    And the response value "/data/8/attributes/isEnabled" is "false"
    And the response has no value "/data/5/attributes/manifestUrl"
    And the response value "/data/5/attributes/localizedName" is "{\"en\":\"Notes\",\"de\":\"Notizen\"}"
    And the response has no value "/data/5/attributes/module"
    And the response has no value "/data/6/attributes/localizedName"
    And the response value "/data/8/attributes/status" is "available"
    And the response value "/data/0/attributes/status" is "incompatible"
    And the response value "/data/1/attributes/name" is "copycat"
    And the response value "/data/1/attributes/status" is "incompatible"
    And the response value "/data/2/attributes/status" is "incompatible"
    And the response value "/data/3/attributes/status" is "incompatible"
    And the response value "/data/4/attributes/status" is "unreachable"
    And the response value "/data/6/attributes/name" is "offline"
    And the response value "/data/6/attributes/status" is "unreachable"
    And the response value "/data/7/attributes/status" is "incompatible"
    And the response value "/data/9/attributes/status" is "incompatible"
    And the response matches the documented schema

  @operation:listProducts:200
  Scenario: A member sees only the products they may use
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    When "bob" sends GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response lists the resources "wiki" in this order
    And the response value "/data/0/attributes/isEnabled" is "true"
    And the response matches the documented schema
    When "bob" sends GET "/api/platform/v1/organization/products/wiki" to tenant "acme"
    Then the response status is 200
    # An enabled product without the use permission, and one that is not enabled, look like an unknown one.
    When "bob" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"
    When "bob" sends GET "/api/platform/v1/organization/products/bulky" to tenant "acme"
    Then the response status is 404
    And the response is the error "not_found"

  @operation:listProducts:200
  Scenario: The owner sees which products are enabled and filters by it
    Given the product "notes" is enabled for the organization "acme"
    And the product "wiki" is enabled for the organization "acme"
    And "alice" gave the permission "wiki.use" to "bob" in "acme"
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isEnabled]=true" to tenant "acme"
    Then the response lists the resources "notes,wiki" in this order
    And the response value "/data/0/attributes/isEnabled" is "true"
    And the response matches the documented schema
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isEnabled]=false" to tenant "acme"
    Then the response lists the resources "bulky,copycat,garbled,legacy,moved,offline,ungated,wonky,work-log" in this order
    And the response value "/data/0/attributes/isEnabled" is "false"
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isUsable]=true" to tenant "acme"
    Then the response lists the resources "notes,wiki" in this order
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isUsable]=false" to tenant "acme"
    Then the response lists the resources "bulky,copycat,garbled,legacy,moved,offline,ungated,wonky,work-log" in this order
    When "bob" sends GET "/api/platform/v1/organization/products?filter[isUsable]=true" to tenant "acme"
    Then the response lists the resources "wiki" in this order
    When "bob" sends GET "/api/platform/v1/organization/products?filter[isEnabled]=false" to tenant "acme"
    Then the response status is 200
    And the response lists 0 resources

  @operation:listProducts:200
  Scenario: A product that is not enabled any more is marked, and the owner cannot use it
    Given the product "notes" is enabled for the organization "acme"
    And the product "notes" is not enabled any more for the organization "acme"
    When "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"
    When "alice" sends GET "/api/platform/v1/organization/products?filter[isUsable]=true" to tenant "acme"
    Then the response lists 0 resources

  Scenario: A product of another organization's tenant is not enabled here
    Given an organization "globex" with the owner "gina"
    And the product "notes" is enabled for the organization "globex"
    When "alice" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "false"
    When "gina" sends GET "/api/platform/v1/organization/products/notes" to tenant "globex"
    Then the response value "/data/attributes/isEnabled" is "true"

  @operation:listProducts:200
  Scenario: An admin without the use permission sees the product as enabled
    Given the organization "acme" has the admin "adam"
    And the product "notes" is enabled for the organization "acme"
    When "adam" sends GET "/api/platform/v1/organization/products/notes" to tenant "acme"
    Then the response status is 200
    And the response value "/data/attributes/isEnabled" is "true"
    When "adam" sends GET "/api/platform/v1/organization/products?filter[isUsable]=true" to tenant "acme"
    Then the response lists 0 resources

  @operation:listProducts:200
  Scenario: The products are paged with cursors and sorted
    When "alice" sends GET "/api/platform/v1/organization/products?page[size]=3&sort=-name&fields[products]=name" to tenant "acme"
    Then the response lists the resources "work-log,wonky,wiki" in this order
    And the response has no value "/data/0/attributes/status"
    And I remember the response value "/links/next" as "next"
    When "alice" sends GET "{next}" to tenant "acme"
    Then the response lists the resources "ungated,offline,notes" in this order

  @operation:listProducts:400
  Scenario: Only declared query parameters are accepted
    When "bob" sends GET "/api/platform/v1/organization/products?filter[licensed]=true" to tenant "acme"
    Then the response status is 400
    And the error source parameter is "filter[licensed]"
    And the response matches the documented schema

  @operation:listProducts:401
  Scenario: Without a session nothing is listed
    When I send GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 401

  @operation:listProducts:429
  Scenario: Too many requests are limited
    Given "bob" has used up the rate limit
    When "bob" sends GET "/api/platform/v1/organization/products" to tenant "acme"
    Then the response status is 429
