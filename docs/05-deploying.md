# Lesson 5: Deploying with CI/CD

## The idea

- **CI (continuous integration):** every time code is pushed, a fresh computer
  installs the project and runs all the checks. If anything fails, you hear
  about it before students do.
- **CD (continuous deployment):** when the checks pass on `main`, the site is
  published automatically. Nobody uploads files by hand, so nobody can forget
  a file or deploy untested code.

Both are defined in one file, `.github/workflows/deploy.yml`. GitHub Actions
reads it and runs it on GitHub's computers ("runners").

### Reading the workflow

```yaml
on:
  push:
    branches: [main] # run on every push to main
  pull_request: # and on every pull request
```

The `check` job runs the same commands you run locally:

```yaml
- run: npm ci # install exact versions from package-lock.json
- run: npm run lint
- run: npm run format:check
- run: npm test
- run: npm run build # copy the site into dist/
- uses: actions/upload-pages-artifact@v5 # hand dist/ to the deploy job (main only)
```

The `deploy` job has `needs: check`, so **it only runs if every check passed**,
and only for `main` (never for a pull request). It publishes the uploaded
`dist/` to GitHub Pages.

The workflow asks for only the permissions it needs: `contents: read` by
default, plus `pages: write` and `id-token: write` for the deploy job. Granting
the minimum is a good habit called **least privilege**.

### What "build" means here

`scripts/build.js` copies `index.html`, `favicon.svg` and `src/` into `dist/`.
Tests, docs, the prototype and config files are not deployed. Many projects use
a bundler such as Vite here to combine and minify files. This one doesn't need
one yet ([Lesson 7](07-whats-next.md) covers when you would).

## Do it

1. On GitHub, open your repository → **Settings** → **Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Go to the **Actions** tab. If the workflow hasn't run since you pushed,
   choose **Check and deploy → Run workflow**.
4. Click the running workflow to watch each step. When `deploy` finishes, it
   shows the site URL:

   ```
   https://YOUR-USERNAME.github.io/algebra1-study/
   ```

5. Open it on your phone too.

### See CI protect you

1. Create a branch and break something small on purpose, such as a typo in
   an imported name in `src/engine/format.js`.
2. Push the branch and open a pull request.
3. Watch the check fail on the PR page (lint will catch it).
4. Fix it, push again, and watch it turn green.

Optional, but recommended: **Settings → Branches → Add rule** for `main` →
**Require status checks to pass before merging** → select `check`. Then even you
can't merge red code by accident.

## Things that will come up

- **"My change isn't showing."** GitHub Pages tells browsers they may cache files
  for about 10 minutes. Wait, or do a hard refresh (Ctrl + Shift + R).
- **Rolling back.** `git revert <bad-commit>` then push. CI redeploys the
  previous behavior within a minute or two.
- **School networks.** Ask IT to confirm that `github.io` (and
  `fonts.googleapis.com`, which serves the fonts) are allowed on student devices.
  If the fonts are blocked, the site still works with fallback fonts.
- **Deprecation warnings.** GitHub periodically retires old versions of actions
  such as `actions/checkout@v7`. If the Actions log warns about one, raise the
  version number in `deploy.yml`.

### Optional: your own domain

1. Buy a domain from any registrar (for example `mrzhaomath.com`).
2. In **Settings → Pages → Custom domain**, enter `www.mrzhaomath.com` and save.
3. At your registrar, add a DNS record: `CNAME` `www` → `YOUR-USERNAME.github.io`.
4. When GitHub shows the DNS check passed, tick **Enforce HTTPS**.

DNS is the internet's phone book: the `CNAME` record says "www.mrzhaomath.com
is another name for YOUR-USERNAME.github.io". Changes can take minutes to hours
to spread. For a bare domain without `www`, GitHub's docs list the `A` records
to add.

A school-owned address (like `math.yourschool.org`) works the same way. IT
adds the `CNAME`.

## Check

- The live URL works and shows Chapters 1–5.
- The Actions tab shows a green run for your latest commit.
- You can explain why the deploy job can never publish code that failed a test.
