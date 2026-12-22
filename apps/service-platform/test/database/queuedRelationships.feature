Feature: Relationship changes queued while SpiceDB refuses the schema
  Migrations 0044 and 0045 queue the relationships of a new permission of
  the built-in `admin` role, which only the schema of their version knows.
  While SpiceDB refuses that schema, the changes wait without using up
  attempts, and they are due at once when it is written. The permissions of
  roles whose changes an earlier version gave up are restored at the start,
  as the roles hold them now.

  Background:
    Given a fresh installation
    And that installation is of an earlier version, migrated up to "0044_sso_proofs_amr_admin_permission" and without the permission "platform.manage_secrets"
    And the database has the tenant "acme" whose built-in admin role holds "platform.manage_webhooks" and is given to "carol"

  @replica
  Scenario: A platform whose schema is refused for longer than the attempts last keeps the changes
    Given a relationship of tenant "acme" uses a relation the next schema lacks
    When a replica that gives a message up after 2 attempts starts on that installation
    And SpiceDB has refused the schema of the replica for 5 seconds
    Then the outbox of tenant "acme" holds 1 pending relationship change without an attempt
    When that relationship of tenant "acme" is deleted
    Then every replica becomes ready
    And the outbox of tenant "acme" gave up no relationship change
    And "carol" holds the permission "platform.manage_secrets" in tenant "acme"

  @replica
  Scenario: A change in backoff from an earlier version does not delay the start
    Given that installation is migrated up to "0045_secrets"
    And the outbox of tenant "acme" tries its relationship changes again in 20 minutes
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And "carol" holds the permission "platform.manage_secrets" in tenant "acme"

  @replica
  Scenario: The start restores what an earlier version gave up, but nothing that was revoked since
    Given the database has the tenant "beta" whose built-in admin role holds "platform.manage_webhooks" and is given to "dave"
    And the database has the tenant "gamma" whose built-in admin role holds "platform.manage_webhooks" and is given to "erin"
    And that installation is migrated up to "0045_secrets"
    And the outbox gave up the relationship changes of every tenant
    And the permission "platform.manage_secrets" was taken from the built-in admin role of tenant "beta" since
    And the outbox gave up taking the permission "platform.manage_webhooks" from the built-in admin role of tenant "gamma"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And "carol" holds the permission "platform.manage_secrets" in tenant "acme"
    And "carol" holds the permission "platform.manage_webhooks" in tenant "acme"
    And "erin" holds the permission "platform.manage_secrets" in tenant "gamma"
    And "dave" does not hold the permission "platform.manage_secrets" in tenant "beta"
    And "erin" does not hold the permission "platform.manage_webhooks" in tenant "gamma"
