---
name: Authentication transition
description: KL-FINANCE's move from Clerk to local password accounts, including the safe legacy-account path.
---

The creator chose Globalpartnersky email/password accounts backed by Neon PostgreSQL, without email confirmation during local signup. Passwords must be at least 8 characters and contain a letter and a digit. Do not present password recovery as automatic unless a recovery flow is configured.

**Why:** the creator asked to restore registration and login, protect loan and contact submissions, and use the saved Neon database.

**How to apply:** keep the Clerk sign-in bridge for legacy users and for secure admin activation. A verified Clerk identity on the configured admin allowlist may promote the matching existing profile before local-password upgrade; never grant admin access based only on an unverified email. Preserve profile IDs and dossier ownership until legacy accounts are safely migrated.
