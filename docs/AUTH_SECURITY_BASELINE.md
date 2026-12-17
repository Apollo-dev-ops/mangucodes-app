# ManguCodes authentication security baseline

## Passwords

- Use Argon2id with at least 19 MiB memory, 2 iterations and parallelism 1; benchmark on the server and raise the cost where practical. If Argon2id is unavailable, OWASP's current scrypt minimum is N=2^17, r=8, p=1. Never use plaintext, reversible encryption, or fast general-purpose hashes such as SHA-256 for passwords.
- Let a password manager generate and fill credentials. Because password-only login is single-factor, follow NIST SP 800-63B-4's minimum length of 15 characters; allow at least 64 characters and Unicode/space, do not impose composition rules, and block common/compromised choices. Avoid silent truncation.
- Keep any optional pepper in a separate secret store, never beside the hash. Use a vetted password-hashing implementation; do not roll a custom primitive.

## Sessions

- After successful login, issue a fresh random session identifier; invalidate prior/pre-auth session state to prevent fixation. For Web, prefer an opaque server-side session with a `__Host-` cookie, `Secure`, `HttpOnly`, `Path=/`, no `Domain`, and `SameSite=Lax` or `Strict`; use CSRF protection for state-changing cookie-authenticated requests. `SameSite=None` is only appropriate if cross-site embedding is required, and must be Secure.
- Set idle and absolute expirations appropriate to a student coding-club app. Provide logout that revokes server-side state, and revoke all sessions after password reset or suspected compromise. Avoid long-lived, unrevocable JWTs for interactive user sessions; if tokens are retained for native clients, support revocation/versioning and rotate credentials.
- Use HTTPS end-to-end. Never log passwords, session IDs, email verification tokens or reset tokens.

## Throttling and recovery

- Rate-limit registration, login, resend-verification, forgot-password, verification and reset endpoints. Combine per-IP/network and per-account/email limits, use progressive delays and bounded lockouts that do not let attackers permanently deny service to victims. Add bot checks/CAPTCHA only when abuse signals justify them.
- Return generic login failures and generic forgot-password responses; avoid account-existence leaks through messages or noticeably different processing paths.
- Verification/reset links should use cryptographically random, sufficiently long tokens. Store only a hash of each token, tie it to one account and purpose, expire it, and invalidate it immediately after use. Reset request responses should be indistinguishable whether an address exists.

## References

[1]: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html "OWASP Password Storage Cheat Sheet"
[2]: https://pages.nist.gov/800-63-4/sp800-63b.html "NIST SP 800-63B-4"
[3]: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html "OWASP Session Management Cheat Sheet"
[4]: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html "OWASP Authentication Cheat Sheet"
[5]: https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html "OWASP Forgot Password Cheat Sheet"
