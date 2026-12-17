# Firebase Authentication for ManguCodes

## Architecture

Firebase Authentication is the credential provider for email/password registration, Google sign-in, email verification and password-reset actions. Expo AuthSession obtains a Google ID token; the Express server exchanges it through Firebase Identity Toolkit using the protected `FIREBASE_WEB_API_KEY` project secret. Firebase UID is the only identity key stored in `users.openId`; the server never associates accounts by email. Username-to-email lookup occurs only on the server using `profiles.username` joined to `users.email`.

ManguCodes application data remains in the existing Manus-managed MySQL database. Email/password Firebase credentials and tokens are used server-to-server. The Google ID token is temporarily supplied by Expo AuthSession to the ManguCodes API for Firebase Identity Toolkit exchange; it is neither stored nor returned to the app after that exchange. The app receives a separate cryptographically random opaque session token after successful sign-in and after checking `emailVerified`. The database stores only its SHA-256 hash, expiry and revocation timestamp in `auth_sessions`. Web gets an HttpOnly cookie with Secure on HTTPS; native app stores the opaque token in Expo SecureStore. Logout revokes the database session and clears the web cookie. Sessions expire after 30 days.

The existing signed Manus JWT path remains only for scheduled-task/Cron callbacks. Normal Manus OAuth callback/session routes and Manus sign-in UI have been removed. Legacy email matches do not cause account linking; an identity must have the same Firebase UID mapping to access its app account.

## Firebase project setup

1. In Firebase Console, create or select the Firebase project.
2. Open **Authentication → Sign-in method** and enable **Email/Password** (email link sign-in is not the same option).
3. Confirm that Firebase email verification and password reset use the default Firebase-hosted action handler. A custom domain is not required for the default handler.
4. The Firebase Web API key is stored in the project as protected secret `FIREBASE_WEB_API_KEY`; do not put it in source, local config files, support messages or chat. The API key is not a Firebase Admin credential. Restrict it to Identity Toolkit API where the Firebase project permits that restriction.
5. Configure Firebase's password policy to align with ManguCodes' minimum of 8 characters and lowercase, uppercase, and special-symbol requirements; use Firebase's built-in email-enumeration protection where available.

## Google sign-in setup

1. In Firebase Console, open **Authentication → Sign-in method**, enable **Google**, and set the project's public support email. Firebase documents Google as an enabled sign-in provider; this is separate from enabling Email/Password.
2. In the linked Google Cloud project, configure the OAuth consent screen, app name, audience and support email. During External-app testing, add test users; publish/verify the consent screen before public launch if Google requires it.
3. Create OAuth client IDs for the platforms being shipped. The **Web application** client uses the deployed HTTPS JavaScript origin (and the exact redirect URI if the Google Cloud client form requires one). The **Android** client is registered with the app package and SHA-1 signing fingerprints; the **iOS** client is registered with the bundle ID. Current Android package and iOS bundle ID are both `space.manus.mangucodes.t028299261649559`. Expo AuthSession's native callback is `space.manus.mangucodes.t028299261649559:/oauthredirect`; the app registers this app-ID scheme alongside its existing deep-link scheme. Native callbacks are not entered as web redirects on Android/iOS client forms; use the fields appropriate to each client type.
4. In Firebase Console, open **Authentication → Settings → Authorized domains** and add the deployed web host if the ManguCodes web version or Firebase email action links use a custom domain. A custom domain is not needed to use Google sign-in in a native build; local web development uses localhost. Also register the web origin in the Google Web OAuth client. Without a stable web origin/domain, web Google sign-in is not ready for production, but native Android/iOS sign-in can still work.
5. Provide the client IDs as public app configuration: `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`, and `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. They may be set in the app build environment or a local `.env` for local builds. Client IDs are identifiers, not client secrets. Never ship a Google client secret in the app. Example:

   ```dotenv
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your-android-client-id.apps.googleusercontent.com
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your-ios-client-id.apps.googleusercontent.com
   ```

6. Expo Go cannot reliably test an OAuth flow that needs the app's custom redirect scheme. Test native Google sign-in using a development build or production build; ensure Android SHA-1 values correspond to the signing certificate for that build, and rebuild after app scheme changes. Web OAuth can be tested in the configured HTTPS web origin.
7. The app sends only the Google ID token to the ManguCodes API. The server exchanges it with Firebase `accounts:signInWithIdp` using `providerId=google.com`, checks the Firebase identity, maps by Firebase UID only, and issues the existing opaque MySQL-backed session. No account is linked by email.

## API behavior

- Registration accepts uppercase or lowercase letters in a username field, canonicalizes the saved username to lowercase, and validates email/password on both client and server. Passwords must be at least 8 characters and contain at least one lowercase letter, one uppercase letter, and one special symbol; a local strength check also rejects common words, obvious sequences and repeated characters. The app never sends a password to an external strength-checking service. Registration creates the Firebase email/password identity, transactionally maps the Firebase UID to a MySQL user and un-onboarded profile, and requests a Firebase verification email. A later sign-in remains blocked until Firebase reports the address verified.
- Sign-in accepts email or username plus password. Username resolution never leaves the server. Unknown usernames and invalid Firebase credentials return a generic credential error. If the address is unverified, the server requests a verification resend (rate-limited) and creates no ManguCodes session.
- Password-reset requests accept username or email and return the same public confirmation whether a corresponding account exists or not. Firebase's hosted email-action flow completes the reset; ManguCodes does not collect or log reset codes or new passwords from email links.
- Auth endpoints use per-IP/per-identifier process-local rate limits as an application-level throttle. Firebase quotas/abuse protections remain necessary because in-memory limits reset on restart and are not distributed across multiple API replicas.

## Operational checks

Before launch, verify that Email/Password is enabled in the intended Firebase project and test registration, verification, verified sign-in, reset email and password reset using a dedicated test account. Do not use a real member account for tests. Confirm that Firebase's email templates and public-facing product name are appropriate. Configure any Firebase authorized domains required by the intended web deployment; custom email sender domain is optional and not needed for the default action handler.

Verify Google sign-in with a dedicated Google test account on each intended platform after the OAuth client IDs, consent screen, package/bundle identifiers, signing fingerprints, and redirect URIs are configured. Expo Go alone does not prove native OAuth works.

## References

- [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin) — enable Google as a Firebase provider and obtain OAuth sign-in credentials.
- [Firebase Identity Toolkit REST API](https://firebase.google.com/docs/reference/rest/auth#section-sign-in-with-oauth-credential) — `accounts:signInWithIdp`, including `providerId=google.com`, the Google `id_token`, response fields, and provider-disabled/malformed-credential errors.
- [Expo OAuth authentication guide](https://docs.expo.dev/guides/authentication/) and [Expo AuthSession reference](https://docs.expo.dev/versions/latest/sdk/auth-session/) — platform-aware OAuth requests, ID-token hook, redirect URI behavior, and Expo Go limitations.
