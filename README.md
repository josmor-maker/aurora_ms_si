# Aurora Coworking Murska Sobota — ms.auroracoworking.com

The source for the Aurora Coworking Murska Sobota website.

**Status: DRAFT.** Built from a copy of the Ljubljana site ([aurora_lj_si](https://github.com/josmor-maker/aurora_lj_si)) on 31 December 2026. Texts and photos are still Ljubljana's and are being rewritten for Murska Sobota. The draft runs on Cloudflare's workers.dev address only; `ms.auroracoworking.com` still points to Carrd until launch.

## What changed from the Ljubljana copy

Removed, because Murska Sobota doesn't have it (or not yet):

- the 3D map (section, `space-map.js`, three.js, `desks.json`)
- the Ljubljana search pages (spaces compared, hot desk, meeting room & call booths, digital nomads)
- the members' room-calendars page (no meeting rooms or booths in Murska Sobota)
- the Ljubljana partner logos (SiliconGardens, Kyuriosity)
- the admin page and Supabase files: Murska Sobota's leads are stored in Ljubljana's table with location 'ms' and listed on Ljubljana's /admin/ page

Draft-only settings, **to undo at launch**:

- `<meta name="robots" content="noindex, nofollow">` on every page and `Disallow: /` in `robots.txt`
- the dark "DRAFT" bar at the top of the home pages (EN + SL)

Search for `DRAFT` to find every one of them.

First-visit leads are saved since 31 Dec 2026, in Ljubljana's Supabase table with location `ms`. Slack #new_ms_visit gets them once the Vault secret `slack_webhook_ms` exists.

## To do for Murska Sobota (decided so far)

- **Hero:** Murska Sobota texts and address; the round badge needs a "MURSKA SOBOTA" version (illustration).
- **The space:** cards for tall tables, seats by the windows, proper coffee, fridge & kitchen, day and night. No call booths, no meeting rooms. Coffee, fridge and 24/7 illustrations can be reused; tall tables (and maybe window seats) are new.
- **Prices:** one membership, not two.
- **Members:** done. "What members are working on" still shows Ljubljana projects: Jose is collecting the Murska Sobota ones from members.
- **Location:** new text and a new illustration; four photos of the Murska Sobota space.
- **Visit form:** remove "booths"; skip public holidays; Murska Sobota's own Slack channel.
- **Footer:** Murska Sobota address and logo text; Facebook + Instagram; links to Ljubljana and auroracoworking.com.
- **New page:** "Coworking in Murska Sobota" (EN + SL), telling the story of Aurora's first space since 2015.
- **Slovenian:** full homepage in Slovenian; reviewed by a Murska Sobota member before launch.
- **Later:** say more about being pet friendly (FAQ line or the story page), e.g. a regular dog in the space.

## Membership requests

The visit section has two tabs: "Book a visit" and "Become a member" (`#membership`). Membership requests go through `/api/membership` in `worker.js` to Supabase `public.membership_requests` (script: `supabase/05_membership_requests.sql` in the Ljubljana repo), ping #new_ms_visit with Jose tagged, and are listed on Ljubljana's /admin/ page. The tax ID and address are never sent to Slack.

## The standard (same as Ljubljana)

- **Plain HTML and CSS.** No CMS, no framework, no build step.
- **Self-hosted fonts and images.** Fonts in `assets/fonts/`, images in `assets/img/`.
- **Readable by AI assistants.** Each page has a Markdown twin (`index.md`) and the site has an `llms.txt`. When you change text on a page, change the `.md` twin too.
- **Brand.** Aurora yellow and navy, Merriweather Sans / Poppins / Inter; colours are variables at the top of `assets/style.css`.

## Working on it

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Commit and push to `main`; Cloudflare deploys automatically (Worker `aurora-ms`).

## Hosting

Cloudflare Workers (static assets), connected to this repo. `wrangler.jsonc` is the config; `.assetsignore` lists repo files that aren't published. DNS for auroracoworking.com is on Cloudflare: at launch, add `ms.auroracoworking.com` as a custom domain on the Worker (after removing the old `ms` records that point to Carrd).

## Slovenian page

`sl/index.html` was built on 31 Dec 2026 as a mirror of `index.html` with `tools/build_sl.py` (a list of English → Slovenian lines). After members and the native-speaker review change the Slovenian, edit `sl/index.html` directly; the script is only a record of the first translation.
