# Social preview

The default 1200 × 630 image is `public/og-image.png`. Rebuild it with
`pnpm build && pnpm share-card && pnpm build` after changing the home page.
The script uses the local Playwright Chromium installation or Chrome.
Article cards use their own illustrations and report their actual dimensions.
