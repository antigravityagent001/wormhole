# Configuration Guide (`config.json`)

Use `config.json` at the project root to control all website content, theme colors, GitHub sync rules, certificates, and repository cards without editing code.

> **Important:** Standard JSON does **not** allow `//` or `/* ... */` comments or trailing commas. Keep `config.json` valid JSON.

---

## 1. Adding a New Repository

When adding a repository under `"repositories"`, copy a template block and update **every** field below so the new card does not share data or images with another project:

| Field | What to change | Example |
| --- | --- | --- |
| `id` | Unique ID string across all entries | `"alyachan000-fsm"` |
| `name` | Exact GitHub repository name | `"fsm"` |
| `fullName` | `<owner>/<repo>` (used for merging live GitHub sync data and SSH/CLI clone commands) | `"alyachan000/fsm"` |
| `owner.login` / `avatarUrl` / `htmlUrl` | GitHub username and profile URL | `"alyachan000"` |
| `description` | Fallback description shown if GitHub API is unavailable | `"A state machine library..."` |
| `htmlUrl` | Direct link to the repository | `"https://github.com/alyachan000/fsm"` |
| `language` | Primary language (match `"languageColors"` casing, e.g. `"Luau"`, `"Python"`) | `"Luau"` |
| `isRecommended` | Set `true` to show the `⭐ RECOMMENDED` badge and pin near the top | `true` |
| `topics` | Array of hashtag labels | `["library", "luau"]` |
| `bannerImage` | Path to this repo's own image in `public/assets/repos/`, or `null` to auto-detect `./assets/repos/<repo-name>.*` and fall back to the code header | `null` or `"./assets/repos/fsm.png"` |
| `account` | Must match an `"id"` in `"profile"."accounts"` (`"main"` or `"alt"`) | `"main"` |

### Keeping Recommendations Consistent with Live GitHub Sync
- Also add the repository name to `"githubSync"."recommendedRepos"` (e.g. `["MathAnimations", "fsm"]`) if you want it marked recommended even when discovered directly via the GitHub API.
- To hide a repository (including live-synced GitHub repos), add its name (lowercase) to `"githubSync"."excludedRepos"`.

### Adding a Custom Preview Image
1. Drop your image file into `public/assets/repos/` (`.png`, `.jpg`, `.jpeg`, `.webp`, or `.svg`), named to match the repository (e.g. `public/assets/repos/fsm.png`).
2. Either set `"bannerImage": "./assets/repos/fsm.png"` on that repository object (and optionally add `"fsm": "./assets/repos/fsm.png"` under `"assetPaths"`), or leave `"bannerImage": null` so the portal auto-checks `./assets/repos/<name>.{png,jpg,jpeg,webp,svg}`.
3. Never leave another repo's `bannerImage` path copied into a new entry.

---

## 2. Other Sections in `config.json`

- **`"site"`**: Edit `"title"`, `"description"`, `"copyrightName"`, `"footerText"`, and `"defaultTab"` (`"repositories"` or `"certificates"`).
- **`"theme"`**: Customize CSS colors (`"primaryColor"`, `"primaryHover"`, `"textMain"`, `"textMuted"`, background gradient stops, `"cardBg"`, `"borderLight"`), `"cardRadius"`, and `"fontFamily"`.
- **`"profile"`**: Change `"name"`, `"handle"`, `"avatarPath"` (stored in `public/assets/profile/`), `"fallbackAvatarUrl"`, `"showOnlineBadge"`, and the `"accounts"` array (`"id"`, `"username"`, `"label"`, `"icon"`, `"url"`, `"variant"`).
- **`"languageColors"`**: Map language names (case-sensitive, e.g. `"Luau": "#00A2FF"`) to hex badge colors.
- **`"certificates"`**: Toggle `"enabled"`, customize `"emptyTitle"` / `"emptyMessage"`, or add items to `"items"`:
  ```json
  {
    "title": "Certificate Title",
    "issuer": "Issuing Organization",
    "date": "2026",
    "url": "https://example.com/verify"
  }
  ```

---

## 3. Applying Changes for GitHub Pages

After editing `config.json` or adding images in `public/assets/repos/`:
- Run `npm run build` so `config.json` and `public/assets/repos/*` are copied into `dist/` and `docs/` before pushing.
