# Security bar: joaojacinto.com

The minimum every change here must meet. Read it before changing anything under "High-risk paths"; `/mp-code-review` checks every diff against it. Rules marked **[hard]** are hard violations: fix before commit or push (pushing to `main` deploys). The rest are judgement calls to mention in the review.

Sources: OWASP HTTP Headers, CSP and XSS cheat sheets; GitHub's "Security hardening for GitHub Actions"; `analyzing-sbom-for-supply-chain-vulnerabilities`, `building-devsecops-pipeline-with-gitlab-ci` (pipeline pattern only) and `configuring-tls-1-3-for-secure-communications` from mukul975/anthropic-cybersecurity-skills @ `87435c9`. Review quarterly.

## High-risk paths
A change touching any of these also gets a diff-only `security-reviewer` pass.
- `.github/workflows/deploy.yml`: the whole deploy path (cloudflared tunnel, SSH to the NAS, tar into the web root, Cloudflare cache purge) lives in this one file
- `joao-website/nginx.conf` and `joao-website/docker-compose.yml`: the nginx container on the NAS that serves the site, and where the live security headers are set (see below)
- `astro.config.mjs`, `integrations/**`, `design-system/scripts/build-tokens.js` (code that runs at build time), `package.json`, `package-lock.json` (new or upgraded dependencies)
- `src/layouts/Base.astro` (every page's `<head>`, inline scripts, the Umami script), `src/lib/script-url.ts`, `public/scripts/**`, any `<script src=...>` or embed from another site
- the files that build HTML from strings today: `src/layouts/Base.astro`, `src/components/ErrorPage.astro`, `src/components/XraySwitch.astro`, `src/pages/case-studies/[slug].astro`, `public/scripts/nav.js`, `public/scripts/compose-modal.js`; and any new use of `set:html`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval` or `new Function`
- forms and the Web3Forms integration: `public/scripts/compose-modal.js`, `src/pages/contact.astro`
- `.mcp.json` and `.claude/hooks/**` (run on the dev machine, not on the site)

**Where the live headers come from:** `joao-website/nginx.conf` (`add_header` lines: X-Frame-Options, nosniff, Referrer-Policy, HSTS 180 days; these match the live headers seen on 2026-12-14), the config of the nginx container on the NAS behind Cloudflare. `deploy.yml` copies only `dist/`, so a change to `nginx.conf` reaches the NAS only when it is copied there and the container restarted by hand. Cloudflare may add or override headers too; check its Transform Rules before assuming the repo file is the whole story. nginx drops server-level `add_header` inside a `location` that sets its own, so every `location` repeats them.

## The bar
1. **[hard]** The repo is public: treat everything committed, history included, as published. No secrets in code. Server-side secrets live only in GitHub Secrets. The one accepted public key is `WEB3FORMS_KEY` (public by design; keep it restricted to this domain in Web3Forms).
2. **[hard]** No HTML built from non-constant input: no `set:html` or `innerHTML` with data that is not a literal from this repo. Do not spread props built from outside data onto elements (see the Astro spread-attribute XSS advisories).
3. **[hard]** The site stays static output. Switching to `output: 'server'` or `'hybrid'`, or adding an adapter, needs a security review first, because server-side advisories then apply.
4. **[hard]** No new third-party script, font, iframe or tracker without the user's yes. Self-host when possible; otherwise pin the version and add `integrity` (SRI).
5. **[hard]** GitHub Actions: third-party actions pinned to a full commit SHA, with the version in a comment. The workflow sets minimal `permissions:` (`contents: read` by default). No `pull_request_target`. Never echo secrets. In `deploy.yml`, packages and repo code run only in the `build` job, and secrets go only to the `deploy` job.
6. **[hard]** CI and deploy fail on high or critical advisories in production dependencies (`npm audit --omit=dev --audit-level=high`). The lockfile stays committed, and CI uses `npm ci`.
7. Deploy over SSH checks a pinned host key rather than turning host-key checking off. The NAS deploy user can write only the web root.
8. Target headers: a CSP (start as `Content-Security-Policy-Report-Only`), HSTS of at least one year, `X-Content-Type-Options: nosniff`, `frame-ancestors 'self'`, `Referrer-Policy: strict-origin-when-cross-origin`, and a `Permissions-Policy` that denies camera, microphone and geolocation. A change must not remove any header that is already live.
9. Forms post only to Web3Forms and keep spam protection. No visitor data is stored in the repo or in logs.
10. Astro stays on a supported major. Dev-only advisories (Retune, the MCP SDK, vite) are reported weekly but do not block a deploy.

## Automatic checks
- Pre-commit: gitleaks `--redact` (phase 2).
- ci.yml (every PR to main): `npm audit --omit=dev --audit-level=high`, build and Playwright tests; SHA-pinned actions, read-only token.
- deploy.yml: gitleaks step, `npm audit` gate, pinned actions, minimal permissions (phase 2). Dependabot, weekly and grouped (phase 2).
- Weekly job: live header check, TLS expiry, full npm audit (phase 3).

## Accepted exceptions
- `WEB3FORMS_KEY` in client code (2026-12-14): public by design.
- Umami analytics script from `umami-lemon-five.vercel.app` in `src/layouts/Base.astro` (2026-12-14): already live before this bar, the user's own instance, no SRI because the script is not versioned.
