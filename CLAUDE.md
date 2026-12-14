# joaojacinto.com

Astro site, static output. Pushing to `main` deploys it to the NAS (`.github/workflows/deploy.yml`, see `docs/deploy.md`).

Before changing anything under the high-risk paths listed in `docs/security-bar.md` (deploy workflow, nginx config, build config and dependencies, layouts and page scripts, anything that builds HTML from strings, forms), read `docs/security-bar.md` first. Its **[hard]** rules must pass before a commit.

`PROJECT_INSTRUCTIONS.md` describes the old single-file site in `joao-website/`; the live site is the Astro app in `src/`.
