# Lesson 4: Git and GitHub

## The idea

- **Git** is a version-control system. A **commit** is a snapshot of the whole
  project plus a message explaining why it changed. History lets you see,
  compare and undo any change.
- **GitHub** hosts a copy of your Git repository online (the **remote**). It
  is also where the automation in Lesson 5 runs.
- A **branch** is a line of work. `main` is what's live. You build features on
  separate branches and merge them when they're done and tested.

Good commit habits, which you can see in `git log`:

- One logical change per commit (formatting separate from features).
- A short summary line ("Add …", "Fix …"), then a body explaining **why**.
- Never commit generated or secret files. `.gitignore` excludes
  `node_modules/` and `dist/`, because anyone can recreate them.

## Do it

### 1. One-time setup

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

This project already has a `.git` folder with its full history, so you don't
need `git init`.

### 2. Commit the lock file

After `npm install` (Lesson 1) there is a new `package-lock.json`. Commit it:

```bash
git status                     # shows package-lock.json as untracked
git add package-lock.json
git commit -m "Add package-lock.json

Records the exact ESLint and Prettier versions so CI installs the same
ones with npm ci."
```

**Why it matters:** `package.json` says "ESLint 10.1 or any later 10.x".
The lock file says "exactly 10.1.0, with exactly these dependencies". CI runs
`npm ci`, which installs from the lock file and fails if there isn't one.
That keeps "works on my machine" and "works in CI" the same thing.

### 3. Create the repository on GitHub

1. Go to https://github.com/new.
2. Name: `algebra1-study`. Choose **Public** (see the note below).
3. Do **not** add a README, .gitignore or license, because the repo already has them.
4. Click **Create repository**.

> **Public or private?** GitHub Pages is free for public repositories. For a
> private repository it needs a paid plan (GitHub Pro, Team or Enterprise).
> A public repo is fine here: the code contains no passwords, keys or student
> data. Never commit any of those to any repo, public or private.

### 4. Push

The easiest way to sign in is the GitHub CLI (https://cli.github.com):

```bash
gh auth login                  # follow the prompts; choose HTTPS
git remote add origin https://github.com/YOUR-USERNAME/algebra1-study.git
git push -u origin main
```

(GitHub Desktop also works, if you prefer a visual tool.)

Refresh the GitHub page: you should see the code, and under **Commits** the
full history, including the original prototype commit.

### 5. The everyday loop

```bash
git switch -c my-change        # new branch
# ...edit files...
npm run check                  # lint + format + tests, same as CI
git add -A
git commit -m "Explain what and why"
git push -u origin my-change
```

Then open a **pull request** (PR) on GitHub from `my-change` into `main`. CI
runs on the PR (Lesson 5). When it's green, click **Merge**. The merge to
`main` triggers the deploy.

Working alone, PRs can feel like extra steps. They're worth it anyway: CI checks
the change before it goes live, and the PR page is a record of what changed and why.

## Check

- `git log --oneline` shows your lock-file commit on top.
- The repository on GitHub shows the same history.
- You can explain why `node_modules/` is not committed but `package-lock.json` is.

## Go deeper

- `git diff`, `git show <hash>` and `git log -p src/engine/choices.js` (the
  history of one file).
- `git revert <hash>` undoes a commit by adding a new one. That's how you
  roll back a bad deploy without rewriting history.
