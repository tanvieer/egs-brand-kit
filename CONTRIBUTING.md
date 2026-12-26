# Contributing

## Change the kit

1. Branch from `main`.
2. Change the template (`skills/egs-brand-kit/templates/`), the script or the docs.
3. Run `npm run samples` and look at every image in `docs/samples/`. Commit the new images with the change, so the README always shows the current look.
4. Add a line under `## [Unreleased]` in `CHANGELOG.md`.
5. `npm test` must pass. Open a pull request.

Design rules the template keeps: the header (logo, both names) and the footer (website, Facebook, Instagram, Telegram group, QR code, three-colour strip) are on every image; colours and fonts match www.egsbd.org; no emoji; no fake buttons on images.

## Release a version

1. Pick the version (see the rules at the top of `CHANGELOG.md`).
2. Set it in all six places: `skills/egs-brand-kit/VERSION`, `metadata.version` in `SKILL.md`, `package.json`, `skills/egs-brand-kit/package.json`, `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`. `npm run check` fails if one is missed.
3. Move the `Unreleased` lines into a new `## [x.y.z] - YYYY-MM-DD` section and update the links at the bottom.
4. Merge to `main`, then tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.
5. The Release workflow tests, builds `egs-brand-kit-vX.Y.Z.zip` and publishes the GitHub release with the CHANGELOG notes.
