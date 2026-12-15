# GBYTE PLACE website

Static source for the Gbyte Place website at https://www.gbyteplace.com/.

The HTML pages share `assets/styles.css`, `assets/script.js`, and the logo mark. `vercel.json` configures security headers and the custom 404 response. `robots.txt` and `sitemap.xml` describe the public pages.

## Review and publish changes

1. Create a branch from `main` and make the proposed changes there.
2. Open a pull request and review its Vercel preview before merging.
3. Check desktop and mobile layouts, keyboard navigation, links, forms, and response headers. Confirm production pages remain indexable, with noindex retained on the thank-you and 404 pages.
4. Merge only after review and approval. Merging to `main` may trigger a Vercel production deployment; verify the production site afterward.

The 2026-10-25 synchronization uses the approved production files recorded in the launch package. Form delivery was confirmed by the owner after launch. 
## Recruitment preview

The only business form here is for client enquiries. Careers uses a read-only Vercel function. Configure CAREERS_HUB_ORIGIN separately for each deployment with the approved HTTPS Hub origin, without a trailing slash. Verify control of the exact host before configuration. A missing origin returns 503 and leaves practice available. No application, CV, token or Hub credential belongs in this project. Keep the page noindex until release approval.

For a synthetic browser run serve this directory on 127.0.0.1 port 4174 alongside the private Hub loopback demo on port 4173. This path reads the local vacancy feed directly. Check the Vercel function separately before launch.
