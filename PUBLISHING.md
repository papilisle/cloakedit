# CloakEdit on GitHub Pages

The site is static and lives in `docs/`: the homepage at `docs/index.html` and the
privacy policy at `docs/privacy/index.html`. Run `npm run verify` with Node 22.
There are no install or build steps. Before publishing, open both pages with
`?lang=en` and `?lang=zh`, switch themes, and check the support and privacy links.

## One-time setup for the account owner

1. In [CloakEdit Pages settings](https://github.com/papilisle/cloakedit/settings/pages),
   select **Deploy from a branch** and save **main** and **/docs**. Leave
   **Custom domain** empty. The account site `papilisle/papilisle.github.io`
   already uses `papilisle.com`, and project sites
   [inherit this domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages#using-a-custom-domain-across-multiple-repositories),
   so the site appears at <https://papilisle.com/cloakedit/>.
2. The repository must be public for Pages on a free plan, and for the public
   GitHub Issues link to work. If the repository is made private, GitHub removes
   the Pages site; make it public again, then repeat step 1 to turn Pages back on.
3. Once the deployment finishes, check <https://papilisle.com/cloakedit/> and
   <https://papilisle.com/cloakedit/privacy/>.

## Updates

Push verified edits to `main`. Check the Pages deployment and public URL.

Keep the privacy policy in step with the app. Review it whenever the app adds a
permission, a network request, a new kind of stored data, an SDK or a new
in-app purchase, and update the date in both languages. The policy URL is
`https://papilisle.com/cloakedit/privacy/`. Use it in App Store Connect and in
the app's paywall. Add `?lang=zh` or `?lang=en` to pick a language; otherwise
the browser language decides.

The homepage uses the `papilisle.theme` preference shared with the studio
homepage. Test both the system default and a manual override.

The download button and QR code (`docs/assets/app-store-qr.svg`) both point to
<https://apps.apple.com/app/id6846910376>. The link has no country code, so
Apple opens each visitor's own store. The studio homepage uses the same QR file.
