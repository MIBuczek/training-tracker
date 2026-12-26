#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${POSTGREST_ROLES_TEST_DATABASE_URL:-}" ]]; then
  printf 'Set POSTGREST_ROLES_TEST_DATABASE_URL to an isolated PostgreSQL test database.\n' >&2
  exit 2
fi

script_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
provisioning_sql="$script_dir/provision-postgrest-roles.sql"

# Running it twice verifies that role and schema provisioning is idempotent.
psql "$POSTGREST_ROLES_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f "$provisioning_sql"
psql "$POSTGREST_ROLES_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f "$provisioning_sql"

psql "$POSTGREST_ROLES_TEST_DATABASE_URL" -v ON_ERROR_STOP=1 <<'SQL'
DO $$
DECLARE
  web_anon_role pg_catalog.pg_roles%ROWTYPE;
  authenticator_role pg_catalog.pg_roles%ROWTYPE;
BEGIN
  SELECT * INTO STRICT web_anon_role
  FROM pg_catalog.pg_roles
  WHERE rolname = 'web_anon';

  SELECT * INTO STRICT authenticator_role
  FROM pg_catalog.pg_roles
  WHERE rolname = 'authenticator';

  IF web_anon_role.rolcanlogin OR web_anon_role.rolsuper OR web_anon_role.rolcreatedb
    OR web_anon_role.rolcreaterole OR web_anon_role.rolreplication OR web_anon_role.rolbypassrls THEN
    RAISE EXCEPTION 'web_anon has login or elevated role attributes';
  END IF;

  IF NOT authenticator_role.rolcanlogin OR authenticator_role.rolinherit
    OR authenticator_role.rolsuper OR authenticator_role.rolcreatedb
    OR authenticator_role.rolcreaterole OR authenticator_role.rolreplication
    OR authenticator_role.rolbypassrls THEN
    RAISE EXCEPTION 'authenticator role attributes are not least-privilege';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_auth_members membership
    JOIN pg_catalog.pg_roles granted_role ON granted_role.oid = membership.roleid
    JOIN pg_catalog.pg_roles member_role ON member_role.oid = membership.member
    WHERE granted_role.rolname = 'web_anon'
      AND member_role.rolname = 'authenticator'
  ) THEN
    RAISE EXCEPTION 'authenticator is not a member of web_anon';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_namespace WHERE nspname = 'api') THEN
    RAISE EXCEPTION 'api schema was not created';
  END IF;

  IF NOT has_schema_privilege('web_anon', 'api', 'USAGE')
    OR NOT has_schema_privilege('authenticator', 'api', 'USAGE')
    OR has_schema_privilege('web_anon', 'api', 'CREATE')
    OR has_schema_privilege('authenticator', 'api', 'CREATE') THEN
    RAISE EXCEPTION 'api schema privileges are not usage-only';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_namespace namespace
    CROSS JOIN LATERAL aclexplode(namespace.nspacl) privilege
    WHERE namespace.nspname = 'api'
      AND privilege.grantee = 0
  ) THEN
    RAISE EXCEPTION 'PUBLIC retains privileges on api schema';
  END IF;
END
$$;
SQL

printf 'PostgREST role provisioning tests passed.\n'