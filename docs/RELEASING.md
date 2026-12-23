# Releasing

Per package, manual: **Actions → Release → Run workflow**. Only `release.yml` publishes — a pushed tag does nothing.

- Local pre-check before dispatching: `pnpm run release:check <package> [version]` (`scripts/release-target.mjs`).

## Dispatch inputs

| input | type | default | meaning |
| --- | --- | --- | --- |
| `package` | string | required | workspace package name, e.g. `spreadsheet-i18n` |
| `version` | string | empty | bare `1.2.3` or `1.2.3-rc.1`, no leading `v`; empty = bump from the commits |
| `publish` | boolean | `true` | publish to npm; forced off for a `"private": true` package |
| `dry-run` | boolean | `false` | stop before committing, pushing, releasing and publishing |
| `publish-only` | boolean | `false` | Verify an existing release and retry only npm. |

## Pipeline

```sh
pnpm install --frozen-lockfile
node scripts/release-target.mjs "$PACKAGE" "$VERSION"   # -> $GITHUB_OUTPUT: path=, publish=
pnpm run check                                         # turbo run check: lint + types + tests, whole workspace
pnpm exec repo-release --pkg="$PACKAGE" [-r "$VERSION" | --bump] --release --push [--publish]
```

- Job: checkout `fetch-depth: 0`, pnpm, Node 24, with the npm bundled in Node (trusted publishing needs npm >= 11.5.1), then the steps above; `concurrency: release`, `cancel-in-progress: false`; permissions `contents: write` + `id-token: write`.
- `release-target.mjs`: resolves packages with `pnpm -r list --depth -1 --json` (unknown name → error listing them), rejects a leading `v`, requires `\d+\.\d+\.\d+(-[0-9A-Z.-]+)?`, and requires the version to be greater than the one on disk. Emits `path=` and `publish=` (`false` when `"private": true`).
- An explicit `version` goes to `-r` only; only a missing version adds `--bump`. `--bump`/`--release` are what write `package.json` and touch git.
- `dry-run` with an empty `version` fails the job (repo-release would only prompt) — a dry run needs an explicit version.
- `--publish` is added only when the `publish` input is `true` **and** the resolved target is not private.
- repo-release then writes `<pkg>/CHANGELOG.md`, bumps `<pkg>/package.json`, commits, tags `<pkg>@<version>`, pushes, creates the GitHub release and publishes to npm; it commits as `github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>`.
### Check a package before releasing

For a public package, both **dry-run** and **publish** build and inspect the npm tarball before creating a tag. Run the same check from the package directory locally, for example from `libs/ssic`.

```sh
out=$(mktemp -d)
npm pack --pack-destination "$out"
pnpm exec publint --strict "$out"/*.tgz
```

Each library uses `prepack` to build from source for both `npm pack` and `npm publish`. The preview uses the version on disk. Publishing builds again after the version bump. Only the selected package is packed.

## Trusted publishers (npm)

- Publishing is OIDC, no token: npmjs.com → the package → Settings → Trusted Publisher → repository `NamesMT/spreadsheet-i18n--mono`, workflow `release.yml`. Set it once per published package.
- Not configured → the publish step fails; untick `publish` to still get the changelog, tag and GitHub release.
- Needed for `spreadsheet-i18n`, `unplugin-spreadsheet-i18n`, `ssic`; `@local/locales` and `@local/tsconfig` are `"private": true` and never publish.

## Release order

- `spreadsheet-i18n` first — no internal dependencies.
- Publish a stable `spreadsheet-i18n` 0.4.x before publishing `ssic`. The CLI needs `failOnError` so a failed conversion returns a nonzero exit code. The workflow checks npm before creating the CLI or plugin release commit and tag.
- Local development links the CLI to the workspace core. Run `pnpm -F spreadsheet-i18n build` before running the compiled CLI locally. The npm tarball declares `^0.4.0`.
- Publish `spreadsheet-i18n` 0.4.1 or a later 0.4.x before publishing `unplugin-spreadsheet-i18n`. Its tests run against the workspace core, and its npm tarball declares `^0.4.1`.
- On 0.x a caret range stops at the next minor. After a core minor release, raise the range in both dependents and release them.

## Retrying an npm upload

Check npm for the exact version and any pending approvals first. Allow time for registry indexing. If publication failed after the GitHub release, select the same public package and its current version on `main`, enable **publish** and **publish-only**, and start with **dry-run** checked. Clear **dry-run** to upload. Prereleases use `next`.

The retry requires an existing public GitHub release, a reachable tag and an unpublished version. It refuses changed source anywhere in the workspace except the release workflow. It skips the changelog, version bump, commit, tag and GitHub release steps.
