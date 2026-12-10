# Security Policy

## Supported Versions

Security fixes are applied to the latest commit on the `main` branch and the current production deployment.

| Version | Supported |
| --- | --- |
| `main` (latest) | ✅ |
| Older commits / branches | ❌ |

## Privacy & Data Scope

Fledge is a static, offline-first Progressive Web App (PWA):
- **No accounts, no backend database, and no tracking/analytics.**
- User progress, settings, and parent voice recordings are stored locally in the user's browser (`localStorage` and `IndexedDB`) and never leave the device.
- External links in the Parent Guide (such as YouTube or reference sites) open in a new tab and are governed by their own privacy policies.

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them privately using one of these methods:
1. **GitHub Private Vulnerability Reporting** (recommended): Go to the **Security** tab → **Advisories** → **Report a vulnerability**.
2. **Email:** Send details to your project contact email (or via the **Send Feedback** link in the app) with `[SECURITY]` in the subject line.

Please include:
- A clear description of the issue and potential impact
- Steps to reproduce (or a minimal proof-of-concept)
- Affected browser/OS or deployment environment (e.g., Cloudflare Pages, Docker)

## Response Expectations

Fledge is maintained as a free, open-source community project. We aim to acknowledge reports within a few days and release a fix as quickly as possible once verified.
