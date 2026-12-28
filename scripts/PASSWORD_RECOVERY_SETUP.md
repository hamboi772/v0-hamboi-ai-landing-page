# Password recovery rollout

The sign-in gate links to a forgot-password form. Supabase Auth sends the email; no app-owned password or reset token database is created. The server accepts a recovery-only OTP hash or the default PKCE recovery code, checks the current authenticated session, and grants a short-lived, HttpOnly session-bound recovery marker. The reset endpoint requires that marker and an official-origin JSON request. It clears the marker after a password update and requests global sign-out. The browser can request email only on the canonical .com site, not a preview.

Local mocked verification: `node scripts/tests/password-recovery.cjs` (uses existing project dependencies, no real email).

Before releasing:
1. With project-owner approval, inspect Supabase Authentication → URL Configuration. Confirm the Site URL is https://www.hamboimindcare.com and add the exact redirect URL https://www.hamboimindcare.com/auth/recovery if absent. Do not add a wildcard.
2. Confirm the reset email template and delivery configuration. The standard confirmation link works with PKCE in the same browser that requested recovery. For cross-device recovery, optionally configure the Recovery email template to use a link such as `{{ .SiteURL }}/auth/recovery?token_hash={{ .TokenHash }}`. The server uses only `type: recovery`. Verify delivery limits with the provider; no SMTP purchase implied.
3. On a dedicated test Supabase project and a test origin configured in that build, use an account you control. Request the email once, test valid reset, invalid/expired/used link, ordinary sign-in, mismatch/weak password, sign-out, and verify new password sign-in. Never use a real teen's account or ask someone to provide a recovery code.
4. Publish only after code review and approval. Do not make changes to hosted settings or send test emails from the preview.

Official references: https://supabase.com/docs/guides/auth/passwords and https://supabase.com/docs/guides/auth/redirect-urls.
