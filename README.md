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
public/          files copied as-is, including CNAME and the favicon
src/assets/      images processed by Astro
src/components/  reusable interface pieces
src/content/     writing and other collections
src/data/        typed site data
src/layouts/     document shells
src/pages/       routes
src/styles/      global CSS
```

`siteOrigin` in `src/data/site-origin.ts` is the single source for the canonical origin. `src/data/profile.ts` and the documentation URLs read it. `astro.config.ts` reads `url` from `src/data/site.ts`, which copies `profile.url`. Page heads build canonical links from that configured origin.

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

Leave GitHub Pages off until the deploy workflow is in the repository. Pushing `public/CNAME` before DNS exists makes GitHub report a broken custom domain.

1. **GitHub Pages source.** Open [Settings, then Pages](https://github.com/smusali/smusali.github.io/settings/pages). Set Source to GitHub Actions after the workflow exists.
2. **Custom domain on that same page.** Enter `smusali.dev`. If GitHub shows a verification TXT record, add that exact name and value in DNS. The token is issued on that page. Turn on Enforce HTTPS after the certificate is ready.
3. **Squarespace DNS** for the registered domain `smusali.dev` (Domains, then the domain, then DNS settings). Remove parking records that point the apex at Squarespace. Then add:
   - four `A` records on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - one `CNAME` on `www` to `smusali.github.io`
4. Confirm `https://smusali.dev` loads and `https://www.smusali.dev` redirects to the apex. No other host, adapter, or paid plan is required.

### Documentation sites

The four project sites stay in their own repositories and deploy on their own. After the user site custom domain is active, GitHub serves them at `https://smusali.dev/<repository>/`. This repository does not copy those docs, and it must not add pages or files at `checkOwners`, `echoChain`, `mcp4api`, or `mcp-cross-exam`.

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
