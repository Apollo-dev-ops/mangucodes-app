# Resend email setup for ManguCodes

## Without a sending domain

Resend supports test-mode email delivery, but its API documentation says testing messages can be sent only to the Resend account owner's own email address. Resend also provides reserved `@resend.dev` addresses to simulate delivery outcomes; these are test sinks, not recipients for real account verification or password-reset messages to club members. The sending API can use a test sender such as `onboarding@resend.dev` for development, subject to account restrictions.

## For real users

Resend requires adding and verifying a domain the project owner controls before sending to other recipients. The `From` address must use that verified domain. Domain verification requires adding Resend's DNS records. Thus, without a domain, ManguCodes can build the email-auth flow and test the sending integration within Resend's limits, but cannot reliably send verification or recovery mail to arbitrary student addresses.

## Sources

[1]: https://resend.com/docs/api-reference/errors "Resend API errors and test-recipient restriction"
[2]: https://resend.com/docs/dashboard/domains/introduction "Resend verified domains"
[3]: https://resend.com/docs/knowledge-base/what-email-addresses-to-use-for-testing "Resend test email addresses"
[4]: https://resend.com/docs/api-reference/emails/send-email "Resend send email API"

## Domain-free alternative: Firebase Authentication

Firebase Authentication supports email/password accounts and provides built-in actions for sending email verification and password-reset messages. Firebase documents custom-domain configuration as an optional customization for the From field and action links, rather than a prerequisite for its built-in email flow. This offers a way to use a managed sender before ManguCodes owns a domain.

ManguCodes could keep Manus-managed MySQL for profiles, usernames, problems, and app data while using Firebase only as the identity/password/email-action service. The app could continue to show only its own username/email + password UI; Google and other provider buttons need not be enabled. Username-based login would need an additional safe lookup/mapping step because Firebase's built-in password sign-in is email-based. The backend would verify Firebase ID tokens and map a Firebase UID to a ManguCodes user row; accounts must not be linked solely by matching email. This is an architecture change from self-managed password hashes and Resend-issued tokens, and adds Firebase configuration and an external auth dependency. Firebase quotas and deliverability should be checked against the selected project plan before launch.

Supabase's built-in email provider is not a practical open-registration alternative: its current documentation specifies a limit of 2 emails per hour. Custom SMTP or a Send Email hook is the documented route to adjust this limit, which reintroduces the sender-provider setup requirement.

## Alternative research sources

[5]: https://firebase.google.com/docs/auth "Firebase Authentication capabilities and usage limits"
[6]: https://firebase.google.com/docs/auth/web/manage-users "Firebase verification and password reset email actions"
[7]: https://firebase.google.com/docs/auth/email-custom-domain "Firebase custom auth email domain configuration"
[8]: https://supabase.com/docs/guides/auth/rate-limits "Supabase Auth rate limits (built-in email: 2 per hour)"

## Firebase REST implementation notes

The server can use Firebase Identity Toolkit REST endpoints rather than shipping a Firebase Admin credential: `accounts:signUp` creates an email/password identity and returns a Firebase ID token; `accounts:sendOobCode` sends verification mail with `requestType: VERIFY_EMAIL` and that short-lived ID token; `accounts:signInWithPassword` checks credentials; `accounts:lookup` returns `emailVerified`; `accounts:sendOobCode` with `PASSWORD_RESET` sends recovery mail; and `accounts:resetPassword` applies the one-time code. The API key is the Firebase project's Web API key, not a service-account private key. The app should keep Firebase tokens internal to auth operations and issue its own revocable opaque session only after email verification.

For username login, resolve the username to an email only on the server, then submit email/password to Firebase; never return the email from a public username lookup. Store the Firebase `localId`/UID as the ManguCodes identity key. Link by UID only, never by matching an email to an existing row.

[9]: https://firebase.google.com/docs/reference/rest/auth "Firebase Authentication REST API reference"
[10]: https://firebase.google.com/docs/auth/admin/verify-id-tokens "Firebase ID token verification requirements"
