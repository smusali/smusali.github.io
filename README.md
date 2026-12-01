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

`url` in `src/data/site.ts` is the single source for the canonical origin. `astro.config.ts` reads it. Page heads build canonical links from that configured origin.

## Manual setup

These steps are done by hand. They are not part of the site build.

### On this machine

1. Review the diff in this repository.
2. Commit it. Suggested subject: `feat(site): initialize static Astro foundation`.
3. Push `main` to `origin` (`git@github.com:smusali/smusali.github.io.git`) when the foundation should be on GitHub.

The user-site repository already exists at [github.com/smusali/smusali.github.io](https://github.com/smusali/smusali.github.io).

### If the domain string changes

Keep these two places identical:

- `url` in `src/data/site.ts` (`https://smusali.dev`)
- the single line in `public/CNAME` (`smusali.dev`, hostname only)

### When you are ready to publish

Leave GitHub Pages off until the deploy workflow is in the repository. Pushing `public/CNAME` before DNS exists makes GitHub report a broken custom domain.

1. **GitHub Pages source.** Open [Settings, then Pages](https://github.com/smusali/smusali.github.io/settings/pages). Set Source to GitHub Actions after the workflow exists.
2. **Custom domain on that same page.** Enter `smusali.dev`. If GitHub shows a verification TXT record, add that exact name and value in DNS. The token is issued on that page. Turn on Enforce HTTPS after the certificate is ready.
3. **Squarespace DNS** for the registered domain `smusali.dev` (Domains, then the domain, then DNS settings). Remove parking records that point the apex at Squarespace. Then add:
   - four `A` records on `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - one `CNAME` on `www` to `smusali.github.io`
4. Confirm `https://smusali.dev` loads and `https://www.smusali.dev` redirects to the apex. No other host, adapter, or paid plan is required.
