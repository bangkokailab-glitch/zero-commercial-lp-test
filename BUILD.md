# LP asset build

> 2026-11-30 — The user clarified that all preview URLs must remain publicly
> viewable while excluded from Google indexing. This supersedes the temporary
> shutdown instruction. Keep all HTML noindex directives, validate locally,
> push to main, then verify the deployed Pages URLs. Do not interpret search
> exclusion as authorization to disable the shared preview again.


The editable CSS and JavaScript remain in `service/lp/`. Inline source blocks from the original page are kept in `service/lp/source-inline/`.

After changing a CSS or JavaScript source, run:

```sh
npm ci
npm run build
```

Commit both the source changes and regenerated `service/lp/page-bundle.css` / `page-bundle.js`. GitHub Pages serves these generated files directly; it does not run npm automatically.

`service/lp/asset-bundle.config.json` preserves the original CSS cascade and JavaScript dependency order. Do not edit the generated bundles directly. When adding a source, add it to this manifest in the appropriate order.

Original artwork is retained. `service/lp/performance-media/` contains lossless WebP delivery versions and the cropped-content SVG banner (the visible SVG pixels were compared against the original). The approved purchased font remains served unchanged by Morisawa.

When deploying a new build, update the bundle query strings in `service/lp/index.html` together so returning visitors load the new assets. Keep the preview site's `noindex,nofollow` and production canonical unchanged. Deployment to `zero-s.jp` requires separate approval.

## Preview search exclusion

The entire `zero-commercial-lp-test` repository is a preview, including saved
versions, source HTML fragments, Japanese paths, and archived production copies.
Every HTML document must contain one robots meta in its head with
`noindex,nofollow,noarchive,noimageindex`. Never transfer this preview policy to
`zero-s.jp` production automatically.

Run `python3 scripts/check-noindex.py` before publishing. The LP asset build runs
this check before writing bundles. GitHub Actions also reports missing or
conflicting directives on pushes and pull requests. This checking workflow does
not gate the separate branch-based Pages deployment.

Source fragments served as HTML include a head so direct visits receive the
same directives. When copying them into an existing page, copy their body content
only. Do not remove the head from the publicly served fragment file.

These directives request search exclusion; they are not authentication. Direct
image/video URLs and the public github.com repository UI are separate resources.
The project-level `robots.txt` is not a host-root robots policy. Complete access
restriction requires a private repository and authenticated hosting or stopping
public hosting. Do not change visibility or disable the shared preview without
confirming the impact on reviewers.
