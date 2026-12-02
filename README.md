# smusali.dev

Personal site of Samir Musali. Static site built with Astro, TypeScript, and Tailwind CSS, published from this GitHub Pages user repository.

The directory layout follows the [Starfolio](https://github.com/webrating/starfolio) Astro portfolio theme (MIT). This project does not copy that theme. It stays a static site with no adapter, backend, or database.

## Requirements

- Node.js 22.12.0 or newer
- npm

## Commands

```bash
npm install
npm run dev
npm run build
npm run preview
```

`npm run dev` starts the local site. `npm run build` typechecks the project and writes the static site to `dist/`. `npm run preview` serves that build. `npm run check` typechecks without building.

The canonical site URL is `https://smusali.dev`.

## Structure

```text
public/          files copied as-is, including CNAME, the favicon, and the social image
src/assets/      images processed by Astro
src/components/  reusable interface pieces
src/content/     writing and other collections
src/data/        typed site data
src/layouts/     document shells
src/pages/       routes
src/styles/      global CSS
```

`siteOrigin` in `src/data/site-origin.ts` is the single source for the canonical origin. `src/data/profile.ts` and the documentation URLs read it. `astro.config.ts` reads `url` from `src/data/site.ts`, which copies `profile.url`. Page heads build canonical links and social cards from that configured origin. The sitemap and `robots.txt` use it too.

## Manual setup

These steps are done by hand. They are not part of the site build.

### On this machine

1. Review the diff in this repository.
2. Commit it. Suggested subject: `feat(site): initialize static Astro foundation`.
3. Push `main` to `origin` (`git@github.com:smusali/smusali.github.io.git`) when the foundation should be on GitHub.

The user-site repository already exists at [github.com/smusali/smusali.github.io](https://github.com/smusali/smusali.github.io).

### If the domain string changes

Keep these two places identical:

- `siteOrigin` in `src/data/site-origin.ts` (`https://smusali.dev`)
- the single line in `public/CNAME` (`smusali.dev`, hostname only)

Documentation URLs are built from `siteOrigin`, so they follow that value.

### When you are ready to publish

`.github/workflows/deploy.yml` builds the site and deploys it when `main` changes. GitHub Pages must use GitHub Actions as its source. `public/CNAME` records the hostname. With an Actions source, GitHub reads the custom domain from the repository Pages setting, not from that file.

1. **GitHub Pages source.** After `main` is pushed, open [Settings, then Pages](https://github.com/smusali/smusali.github.io/settings/pages). Set Source to GitHub Actions. If the first run fails because the source was still unset, rerun that workflow.
2. **Verify the domain.** In GitHub profile settings, under Pages, add `smusali.dev`. Add the TXT record GitHub shows in Squarespace DNS. The host is `_github-pages-challenge-smusali`. Confirm the record, click Verify, and leave the TXT record in place. This stops another GitHub user from attaching the domain.

   ```bash
   dig _github-pages-challenge-smusali.smusali.dev +nostats +nocomments +nocmd TXT
   ```

3. **Custom domain.** On the repository Pages page, save `smusali.dev`. GitHub recommends saving the domain before the public DNS cutover. A temporary broken-domain warning is expected until the records propagate.
4. **Squarespace DNS** for the registered domain `smusali.dev` (Domains, then the domain, then DNS settings). Remove parking A, AAAA, and `www` records that point at Squarespace. Do not change nameservers, do not add a wildcard record, and do not use Squarespace URL forwarding for `www`. Then add:
   - four `A` records on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - four `AAAA` records on `@`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - one `CNAME` on `www` to `smusali.github.io`
5. **HTTPS.** When the certificate exists, turn on Enforce HTTPS. GitHub then redirects `http` to `https`, and `https://www.smusali.dev` to `https://smusali.dev`, because the saved custom domain is the apex.
6. Confirm `https://smusali.dev` loads with no certificate warning, and that `https://www.smusali.dev` redirects to the apex. Hosting stays on free GitHub Pages for this public repository. No other host, adapter, or paid plan is required.

### Documentation sites

The four project sites stay in their own repositories and deploy on their own. The Pages workflow publishes only this site. After the apex responds from GitHub, GitHub serves the project sites at `https://smusali.dev/<repository>/`. This repository does not copy those docs, and it must not add pages or files at `checkOwners`, `echoChain`, `mcp4api`, or `mcp-cross-exam`.

Those URLs currently show the Squarespace "Coming Soon" page. Change each project's `site_url` only after `https://smusali.dev/<repository>/` returns the documentation site. A redeploy before that writes canonical URLs at the parking page.

In each of `checkOwners`, `echoChain`, `mcp4api`, and `mcp-cross-exam`:

1. Leave the repository Pages custom domain empty. Do not add a `CNAME` file under `docs/` or on `gh-pages`.
2. Set `site_url` in `mkdocs.yml` to the matching URL below. Keep the repository name's exact case and a trailing slash. Set `Documentation` in `pyproject.toml` to the same URL.
   - `https://smusali.dev/checkOwners/`
   - `https://smusali.dev/echoChain/`
   - `https://smusali.dev/mcp4api/`
   - `https://smusali.dev/mcp-cross-exam/`
3. In `checkOwners`, replace the lowercase `checkowners` Pages path in both files. GitHub repository links may stay lowercase. Pages paths may not.
4. Push `main`. The existing docs workflow republishes the `dev` version. That refreshes the public site for `echoChain`, `mcp4api`, and `mcp-cross-exam`, because `latest` is an alias of `dev`.
5. `checkOwners` also needs the released version rebuilt. `latest` is an alias of `0.7.0`, and a push to `main` does not rebuild it. From tag `v0.7.0`, reapply only the `site_url` change, then run `mike deploy 0.7.0 --push --update-aliases latest` and `mike set-default latest --push`. Do not publish current `main` as `0.7.0`.

After the domain cutover, confirm each site:

- The root URL redirects into `latest/`, and CSS plus `latest/search/search_index.json` load.
- Search returns results. The canonical href is on `https://smusali.dev/<repository>/...` and that URL returns 200.
- `https://smusali.github.io/<repository>/latest/` redirects to the same path on `smusali.dev`.

GitHub redirects the old `smusali.github.io/<repository>/...` links, including versioned paths, after the custom domain is active. This site does not add its own redirect files.

## Share the site

`npm run build` writes `dist/`. `npm run qa` then checks that build: internal links and assets, one heading and alt text on every page, shared profile text, desktop and mobile navigation, contact and resume actions, and Lighthouse on representative pages. Performance, accessibility, and SEO need 90 or better. Run both before sharing a change:

```bash
npm run build
npm run qa
```

### Publish an essay

Add `src/content/writing/<name>.md`. The page title is the heading, so the body starts at a second-level heading. A `draft: true` essay stays out of the production build.

```md
---
title: Note title
description: One sentence summary.
published: 2026-12-01
tags:
  - infrastructure
draft: false
---

## Section

A sentence can include a [link](/projects/).
```

### Publish a photograph

Add `src/content/journeys/<name>.md` and put the image beside that file. `image` is a path relative to the note. `alt` is required. `caption`, `location`, `year`, and `featured` are optional. The build strips EXIF, IPTC, and XMP from published rasters. Set `featured: true` to show the photograph on the homepage.

```md
---
title: Coast
image: ./coast.jpg
alt: Evening light on a rocky coast.
caption: Last light on the rocks.
location: Big Sur
year: 2026
featured: false
draft: false
---
```

### Outside this repository

These steps are not part of the build.

1. On GitHub, open [profile settings](https://github.com/settings/profile) and set Website to `https://smusali.dev`. Set the same URL on this repository's About website field.
2. On LinkedIn, open contact info and add website `https://smusali.dev` with the label Personal.
3. After `main` is pushed, confirm the Pages workflow is green, `https://smusali.dev` loads, `https://www.smusali.dev` redirects to the apex, and the certificate is valid. Run Lighthouse once on `https://smusali.dev`. The local check uses HTTP, so it cannot see that certificate. Best Practices there should pass with HTTPS.
4. The four documentation sites still deploy from their own repositories. Use the steps under Documentation sites. This repository must not gain pages at `checkOwners`, `echoChain`, `mcp4api`, or `mcp-cross-exam`.
