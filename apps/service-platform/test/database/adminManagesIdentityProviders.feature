Feature: Admins of earlier organizations manage identity providers and secrets
  A new organization's built-in `admin` role holds every platform
  permission of `admin`. `platform.manage_identity_providers` came after
  many organizations were created: migration 0044 gives it to the built-in
  `admin` role of each of them that lacks it, in the database and, through
  the outbox, in SpiceDB, so their admins can add identity providers.
  Migration 0045 does the same for `platform.manage_secrets`.

  @replica
  Scenario: The built-in admin role of an earlier organization gains the permission, and one that holds it is left alone
    Given an empty database
    And the database is migrated up to "0043_sso_sign_in"
    And the database has the tenant "acme" whose built-in admin role holds "platform.manage_webhooks" and is given to "carol"
    And the database has the tenant "beta" whose built-in admin role holds "platform.manage_identity_providers" and is given to "dave"
    When 1 replicas of the service start on that database at the same time
    Then every replica becomes ready
    And every migration was applied once
    And the built-in admin role of tenant "acme" holds the permissions "platform.manage_identity_providers, platform.manage_secrets, platform.manage_webhooks"
    And "carol" holds the permission "platform.manage_identity_providers" in tenant "acme"
    And "carol" holds the permission "platform.manage_webhooks" in tenant "acme"
    And "carol" holds the permission "platform.manage_secrets" in tenant "acme"
    And the built-in admin role of tenant "beta" holds the permissions "platform.manage_identity_providers, platform.manage_secrets"
    And the outbox of tenant "beta" holds no relationship write of the permission "platform.manage_identity_providers"
    And "dave" holds the permission "platform.manage_identity_providers" in tenant "beta"
