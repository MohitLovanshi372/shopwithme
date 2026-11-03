# Conflict resolution: Phase 5 against main

Conflict fix prepared for Pull Request #7.

**Active application files** (`index.html`, `app.js`, `style.css`, `server.js`) use the Phase 5 development implementation, which integrates the account-backed cart, admin routes and 124 sample products. The Phase 5 backend rejects the earlier main rewrite's known demo-admin default and unsafe fallback behavior.

GitHub's `main` had a separately rewritten storefront UI and backend. That frontend version was not automatically combined with Phase 5 because the DOM and API contracts differ. Its HTML/CSS/JavaScript and package definition are preserved here as reference-only `.txt` files. **These are not live pages or scripts and are not tested as a working alternative frontend.**

Previous `main` at commit: `bc4066e1adfe3d0652cc14581a71df2f0e484f5d`.
Phase 5 original head: `637ac8d3a102875c46dbe4e6f0c436383957d238`.

Merge strategy: keep tested Phase 5 working tree as canonical, include earlier `main` as merge ancestry, archive the overwritten main frontend for later manual review. This resolves Git conflicts without silently deleting the prior design work from the repository history.

Before merging PR #7 into `main`, inspect its Files changed list, verify GitHub Actions, and understand that the active website will switch from the previous main UI to the Phase 5 UI.

After merge, `npm run seed` must be run against the configured MongoDB database; GitHub merge does not insert database records. The app is demo-only and does not process real payments.
