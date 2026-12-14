Feature: Start against empty infrastructure
  At start the service migrates its schema `platform` as the owner role
  (forward only, under an advisory lock, so replicas that start together
  apply each migration once), grants the application role its rights and
  writes the base SpiceDB schema. It is ready once both are done.

  Scenario: The service migrated the empty database and wrote the SpiceDB schema
    Then the schema "platform" has the tables "data_key, outbox_message, tenancy_tenant"
    And every migration was applied once
    And the SpiceDB schema defines "tenant, user, service_account, team, product"
    And the SpiceDB schema does not define "ungated/page"

  Scenario: Replicas that start together on an empty database migrate it once
    Given an empty database
    When 3 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
    And the schema "platform" has the tables "data_key, outbox_message, tenancy_tenant"

  Scenario: A new master key wraps the data keys again at the start
    Given an empty database
    And a tenant "acme"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    Given the tenant "acme" is a tenant of the database too
    And a data key of tenant "acme" wrapped with the current master key
    When a replica starts on that database with a new active master key
    Then the data key of tenant "acme" is wrapped with the new master key

  Scenario Outline: A configuration with the removed setting <setting> stops the start with a message
    When the service is started with the setting "<setting>" set to "x"
    Then the service did not start
    And its log says "Invalid configuration"
    And its log says "<message>"

    Examples:
      | setting                          | message                                                      |
      | platform.licensing               | platform.licensing is gone                                   |
      | platform.durations.licenseSweep  | platform.durations.licenseSweep is gone                      |
      | platform.products.0.plans        | plans are gone                                               |
      | platform.products.0.defaultPlan  | defaultPlan is gone                                          |
      | platform.tenancy                 | platform.tenancy is gone                                     |
      | platform.baseUrl                 | platform.baseUrl is gone                                     |
      | platform.signingKeys             | platform.signingKeys is gone                                 |
      | platform.mfa.encryptionKeys      | platform.mfa.encryptionKeys is gone                          |
      | platform.webhooks.encryptionKeys | platform.webhooks.encryptionKeys is gone                     |

  Scenario: A platform with operators started on a database that has tenants enables no product by itself
    Given an empty database
    And a tenant "acme"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    Given the tenant "acme" is a tenant of the database too
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And the tenant "acme" has 0 enabled products
    And the outbox of tenant "acme" holds no "platform.product.enabled" event

  Scenario: Replicas without operators that start together enable each product once for a tenant
    Given an empty database
    And a tenant "acme"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    Given the tenant "acme" is a tenant of the database too
    When 2 replicas of the service without operators start on that database at the same time
    Then every replica becomes ready
    And the tenant "acme" has 10 enabled products
    And the outbox of tenant "acme" holds exactly one "platform.product.enabled" event about each of the products "bulky,copycat,garbled,legacy,moved,notes,offline,ungated,wiki,wonky"
