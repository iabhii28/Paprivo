# Paprivo Assets

Edit these files directly to customize app credits, profile pictures, and offline changelog notes without touching component code:

- **`changelog.json`**: Fallback changelog entries shown in **Settings > Others > What's New** when offline or if the live GitHub `build.json` cannot be reached.
- **`team.json`**: Developer profile, App Contributors, and Language Contributors. Set each `avatar` field to a filename inside `images/`.
- **`images/`**: Replace or add profile pictures here (`.jpg`, `.png`, `.webp`) and update the matching filename in `team.json`.

## Live GitHub Files

- **Update Popup**: Push `update.json` to `https://raw.githubusercontent.com/iabhii28/Paprivo/main/update.json`. Bump `versionCode` above `AppConfig.APP_VERSION_CODE` (`2`) to trigger the bottom-sheet update drawer.
- **Live Changelog**: Push `build.json` to `https://raw.githubusercontent.com/iabhii28/Paprivo/main/build.json`. The app reads `releases` (array of `{ version, date, title, items }`), or a single release object with `{ version, date, title, changelog/items }`, and falls back to `changelog.json` if unavailable.
