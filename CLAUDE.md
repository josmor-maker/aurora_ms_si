# Instructions for Claude: Aurora Coworking Murska Sobota site

This repo is the website for Aurora Coworking Murska Sobota. Every push to `main` deploys to Cloudflare (Worker `aurora-ms`). It is currently a DRAFT on the workers.dev address; Jose (owner) decides when it launches on `ms.auroracoworking.com`.

## Before editing

- `git pull` first.
- Read the README: it lists what is decided for Murska Sobota and the draft-only settings.

## Rules

- Plain HTML/CSS only. No frameworks, build steps, CMS, trackers or external scripts/fonts. Assets stay self-hosted in `assets/`.
- Every content change goes into both `index.html` and `index.md` (and the Slovenian pair in `sl/`), and into the JSON-LD block and `llms.txt` when it touches the address, contact details, prices or links.
- Keep Aurora's look: yellow and navy, Merriweather Sans / Poppins / Inter.
- Write in the house style described in `STYLE.md` (taken from the Ljubljana site).
- Use Jose's wording when he gives it. If you propose new wording, show it to him before publishing.
- Never use the word "entrepreneurial".
- Slovenian texts must be reviewed by a native speaker from Murska Sobota before launch.

## Leads

- Decided (Jose, 31 Dec 2026): Murska Sobota's leads go into Ljubljana's Supabase table `public.leads` with `location = 'ms'`.
- The database pings Slack #new_ms_visit through the Vault secret `slack_webhook_ms`. Never send MS leads to Ljubljana's channel.
- Changes to the shared table or its functions affect Ljubljana's live form too: test both locations.

## Publishing

- Small, clearly requested edits: commit to `main` and push. Report what changed and give the link.
- Larger changes: push to a branch; Cloudflare builds a preview URL. Merge after Jose approves.
- Preview locally (`python3 -m http.server`) at desktop and phone widths before pushing.

## Don't

- Don't touch DNS or the custom domain; Jose decides that.
- Don't remove the draft settings (noindex, DRAFT bar, robots.txt) until Jose says the site launches.
