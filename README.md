# Monkeystories Web

Static GitHub Pages reader backed by Supabase. No server-side secrets are used in the browser; all exposed tables use Row Level Security.

## Deploy
The included GitHub Actions workflow publishes the repository root to GitHub Pages on pushes to `main`. In repository Settings → Pages, choose **GitHub Actions** as the build source.

## Supabase
Project: `rgurxcwmwgtvuwosopww` (Singapore). The public publishable key is configured in `assets/config.js`; it is safe to expose only because RLS is enabled. Never add a service-role/secret key to this repository.

## Features
- Published story listing, category filter and search
- Story reader and published chapter listing
- Supabase Auth sign-in and sign-up
- Public analytics event recording
- Reader-side account shell

## Remaining launch configuration
- Create an Admin user in Supabase Auth, then promote that profile from SQL Editor:
  `update public.profiles set role='admin' where id=(select id from auth.users where email='YOUR_ADMIN_EMAIL');`
- Configure email confirmation and SMTP.
- Configure a verified rewarded-ad provider and server-side callback before enabling chapter unlocks. This repository intentionally does not fake ad verification or grant unlocks from browser JavaScript.
- Add original, rights-cleared stories and update Privacy/Terms pages before public launch.
- GitHub Pages is static hosting; dynamic story pages are client-rendered and do not provide full per-story server-rendered SEO. Add prerender/static page generation for stronger indexing.

## Local testing
Open through a local static server (not file://), then test sign-in, published stories and RLS behavior.


## CMS-connected reader
The reader displays published stories and chapters from the Monkeystories CMS, supports bookmarks and moderated comments, records views through `record_story_view`, and renders only enabled standard ad slots in a sandboxed iframe. Rewarded unlocks are not enabled until server-side provider verification is configured.
