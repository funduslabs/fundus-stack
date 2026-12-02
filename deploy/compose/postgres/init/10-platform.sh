#!/bin/sh
# Runs once, when the PostgreSQL volume is empty. Creates what an operator
# creates for the bundle (ADR G-0011 §2.5, §7.4.3):
#
# - in the database `fundus`, the platform's owner role `platform_owner`
#   (may create schemas; the platform creates its schema `platform`, runs
#   its migrations and grants the application role its rights) and its
#   application role `platform_app` (plain login role, no BYPASSRLS);
# - the database `spicedb`, owned by the role `spicedb`.
#
# No role but the superuser may connect to a database it was not granted.
#
# A product adds its own two roles the same way (README: Adding a product).
set -eu

psql --set ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set owner_password="$PLATFORM_DATABASE_OWNER_PASSWORD" \
  --set app_password="$PLATFORM_DATABASE_APP_PASSWORD" \
  --set spicedb_password="$SPICEDB_DATABASE_PASSWORD" <<'SQL'
create role platform_owner login nosuperuser nocreatedb nocreaterole nobypassrls password :'owner_password';
create role platform_app login nosuperuser nocreatedb nocreaterole nobypassrls password :'app_password';
-- Every role connects only to the databases it is granted.
revoke connect, temporary on database postgres, template1 from public;
revoke connect, temporary on database fundus from public;
grant connect on database fundus to platform_owner, platform_app;
grant create on database fundus to platform_owner;
revoke create on schema public from public;

create role spicedb login nosuperuser nocreatedb nocreaterole nobypassrls password :'spicedb_password';
create database spicedb owner spicedb;
revoke connect, temporary on database spicedb from public;
SQL
