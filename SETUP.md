# Jaydip's GitHub profile

Open preview.html in your browser to watch the cards animate. Switch themes using the button. The preview button is local only. GitHub displays the README and chooses images using the viewer's color preference.

## Publish

Create a public repository named codepool1437 under the codepool1437 account. Leave GitHub's automatic README, license and .gitignore options unchecked. If that repository already exists, clone it, preserve any existing work, and merge these files into it instead.

For a new empty repository, open PowerShell in the extracted folder containing README.md and run the following.

~~~powershell
git init -b main
git add .github .gitignore README.md SETUP.md build.mjs fetch.mjs profile.json portrait.json logos.json snapshot.json cards preview.html
git diff --cached --stat
git commit -m "Build animated profile from GitHub activity"
git remote add origin https://github.com/codepool1437/codepool1437.git
git push -u origin main
~~~

Check Actions → Profile cards. The workflow runs on pushes to main, manually and daily at 01:47 UTC (07:17 IST). It requests contents write access for the built-in repository token. No personal token, external image service or npm install is needed. If blocked, check Actions permissions and main branch rules. The initial images work even if the job fails. GitHub can cache images.

## Update

Run git pull --ff-only before editing. Change profile.json, commit it and push. For a local rebuild run node build.mjs from the repository root with Node 22 or newer. Keep two A–Z name lines, four projects, four public links, four About rows and twelve tools. Tool paths come from logos.json. The portrait is a 40 by 40 brightness grid. No original photograph is included. Anything pushed to this public repository is visible, including profile.json and snapshot.json.

## Reading the numbers

- Commits count GitHub search results by author on indexed default branches. PRs and issues are separate authored search counts. Stars are received stars and repositories count owned public non-forks. Tower heights use a logarithmic scale. Labels give exact values.
- The 100 cells are a byte-weighted mix from GitHub's languages endpoint, excluding forks and the profile repository. The smaller languages are grouped as Other. Rounding preserves a total of 100.
- The calendar and longest consecutive run use days visible in GitHub's contribution calendar. Equal streaks highlight the earliest. These are different from all-time commit search counts.
- The initial snapshot comes from public GitHub data. The workflow uses REST and GraphQL with the built-in token. No private repository access is requested. Private contribution visibility settings can affect anonymous totals.
- The footer is a decorative terminal animation. Check Actions for actual refresh status. Reduced-motion settings show completed cards.

Brand paths are from Simple Icons 16.41.0 (CC0, https://simpleicons.org). The Java tile uses the OpenJDK icon. Brand names and marks belong to their owners.
