# Members’ Pledge leaderboard

Each Rotaract member has a ₱7,000–₱8,000 pledge for Ipadayun An Pasko 7.0. The leaderboard shows how much each member has raised and how much remains to reach ₱7,000. It also shows progress toward the poster’s ₱100,000 campaign goal. The leaderboard starts empty, and equal amounts share a rank. DISCON incentives follow the poster and awards are determined separately by the organizers.

## Publish on GitHub Pages

1. Create a separate GitHub repository and upload the contents of this folder to its root. Include `.nojekyll`.
2. In **Settings → Pages**, choose **Deploy from a branch**, then **main → / (root)**. Keep the publishing branch as the repository’s default branch.
3. Share the link shown in **Settings → Pages**. On a standard GitHub Pages address, **Admin** opens the repository’s `rankings.json` on GitHub.

## Update the rankings

Give repository write access only to the people who should manage the leaderboard. The admin signs in to GitHub, opens `rankings.json`, clicks the pencil and commits to the publishing branch. GitHub republishes the site after the commit.

Use one row per member, with a public display name and their cumulative amount in pesos. Enter plain numbers with up to two decimal places. The example below is illustrative.

```json
[
  { "name": "Member A", "amount": 7500 },
  { "name": "Member B", "amount": 5150.5 }
]
```

Publish only names and totals that the club intends to share publicly. Repository history can retain earlier entries.

## Netlify or a custom domain

For Netlify, import the new GitHub repository, leave the build command blank, and use `.` as the publish directory. Updates still come from GitHub commits. On Netlify or a custom domain, **Admin** opens the local instructions in `admin.html`. To link directly to your repository there, set the Admin link in `index.html` to `https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY/blob/HEAD/rankings.json`.

## Local preview

Run `python -m http.server 8000` from this folder and open `http://localhost:8000/`.
