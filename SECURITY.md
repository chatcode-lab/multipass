# Security policy

## Reporting a vulnerability

Please do not open a public issue for a suspected vulnerability or exposed credential. Email [hello@chatcode.dev](mailto:hello@chatcode.dev) with:

- the affected URL, component, or commit;
- a concise reproduction;
- the likely impact; and
- any safe mitigation you have already tested.

Do not access data that is not yours, degrade the service, or publish credentials while testing. We will acknowledge a useful report as soon as practical and coordinate disclosure after a fix is available.

## Scope

Security reports may cover the application at `multipassrank.com`, its same-origin APIs, the Cloudflare Workers, deployment workflow, or this repository. Data accuracy and ordinary visa-policy disagreements are research issues rather than security vulnerabilities; those can use a normal GitHub issue without including personal information.

## Dependency maintenance

Run `npm run security:audit` to check production and development dependencies. CI and deployment reject active advisories at every severity; an unavailable audit service is a failed check, not a clean result. Weekly Dependabot updates group routine minor/patch runtime and tooling changes, with a separate security-update group. Routine major migrations are manual: the `allow.update-types` filter [does not restrict security updates](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#update-types-allow). Updates still require review and the complete test suite before merging.

ESLint and TypeScript-ESLint now depend on Minimatch 11, so the former v10-to-v11 override is no longer needed. The lockfile uses `11.0.31`, which includes the [nested-brace glob fix](https://github.com/advisories/GHSA-p9q2-3w37-w9wr). Keep glob and ignore-pattern coverage when updating it.

The scoped `ws` override keeps Cloudflare's tooling on `8.23.4` or the next reviewed fix while its upstream dependencies still resolve to older releases ([advisory](https://github.com/advisories/GHSA-8862-65x6-997w)). Remove the override once upstream resolves to a patched version.

Only dismiss an alert when its applicability has been established. For example, [GHSA-ch52-4w7c-c8xp](https://github.com/advisories/GHSA-ch52-4w7c-c8xp) was withdrawn on 28 October 2026 as not a valid vulnerability; that does not justify dismissing active advisories or claiming an upgrade fixed it.

The December 27 update scopes a `css-select` 7 override to Astro's SVGO 4.1.0 so its dependency can resolve to patched `domutils` 4.1.2 ([advisory](https://github.com/advisories/GHSA-42h4-gpjh-8xhf)). The `css-what` pin remains at 8.1.0. The selector major is covered by an SVGO stylesheet-inlining regression check. Remove the scoped override once the upstream Astro/SVGO dependency chain resolves to patched packages without it.
