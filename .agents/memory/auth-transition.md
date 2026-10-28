---
name: Authentication transition
description: KL-FINANCE's move from Clerk to local password accounts, including the safe legacy-account path.
---

The creator chose KL-FINANCE email/password accounts backed by PostgreSQL, without email confirmation during signup. Passwords must be at least 8 characters and contain a letter and a digit. No email provider was connected, so password recovery must not be presented as automatic.

**Why:** the creator explicitly chose Neon-backed accounts and dismissed the email integration card.

**How to apply:** keep the Clerk sign-in bridge only for existing users to link their verified account to a new password while preserving the existing profile ID and dossier ownership. Do not link or grant admin access based solely on an unverified email. Remove Clerk only after legacy accounts have been safely migrated.
