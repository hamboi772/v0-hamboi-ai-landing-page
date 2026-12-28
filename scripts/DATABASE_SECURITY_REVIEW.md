# MindCare database access review

This review branch does not apply database changes. Do not run legacy setup scripts on a hosted Supabase project, especially both files with the 003 prefix. Those scripts can reinstate broad policies.

## Isolated test
The local script `scripts/tests/private-data-isolation.cjs` tests the actual PostgreSQL row-level-security behavior in a disposable in-memory PGlite database, with two synthetic identities and a simulated auth.uid(). It explicitly creates the legacy baseline, installs the new policy migration twice, and checks owner CRUD, non-owners, signed-out access and retired data. It does not authenticate to Supabase, inspect hosted records or verify the hosted schema.

Run from the repository root:
1. Install the test-only dependency in a temporary directory (no production dependency changes): `npm install --prefix /tmp/mindcare-pg-test @electric-sql/pglite@0.6.4 --no-audit --no-fund`.
2. Run `NODE_PATH=/tmp/mindcare-pg-test/node_modules node scripts/tests/private-data-isolation.cjs`.

The separate mocked application test can run with the existing project dependencies: `node scripts/tests/private-api-ownership.cjs`. It does not contact Supabase or AI providers.

## Proposed hosted rollout (requires separate approval)
1. Confirm the intended Supabase project and obtain a backup or documented recovery point without exporting user records to an assistant.
2. Inspect only schema and policy/privilege metadata with `review_policy_metadata.sql`. Confirm table/column names, existing grants, policy roles, and any other API consumers. Do not query actual user rows.
3. Review `005_private_data_access_review.sql` against that metadata. It preserves historical rows and uses one transaction; missing expected tables cause rollback. Do **not** replay legacy scripts to fix missing tables.
4. On an approved staging project with no real user records, apply the reviewed migration and verify app behavior with two dedicated synthetic accounts and a signed-out browser. Use fake wellness text only and clean up only the created test accounts/rows.
5. With specific approval, apply the policy migration to production, verify policy metadata and controlled synthetic test behavior, then release the reviewed application code. If metadata differs, stop for review. No automatic production policy changes are authorized. Review the waitlist's insert-only public access separately; its API returns a common acceptance response so duplicate membership is not disclosed.

Referral sharing remains a public .com link; the legacy automatic conversion tracking and code creation are paused. Historic referral metadata is visible only to a matching authenticated owner through the proposed API, and historic reading/conversion rows are preserved but unavailable to ordinary clients. No service-role credential is needed for that API. Future tracking should be a separate consent-conscious design.

Never claim a local test proves the hosted policy state. Existing source and deployment build success are not evidence of deployed RLS configuration.
