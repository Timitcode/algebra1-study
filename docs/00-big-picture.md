# Lesson 0: The big picture

## The idea

The quiz game started as one HTML file that Claude published as an artifact. It
worked, but it had the problems every prototype has:

| Prototype                                    | Real website                                                  |
| -------------------------------------------- | ------------------------------------------------------------- |
| One 300 KB file you can't really read        | Small files, each with one job                                |
| The only copy lives on someone else's server | The code lives in **Git**, with full history, on your machine |
| "Does it still work?" means clicking around  | **Automated tests** answer that in 5 seconds                  |
| Publishing is a manual step                  | **CI/CD**: push to GitHub and it tests and deploys itself     |
| A URL you don't control                      | A URL you own (optionally your own domain)                    |

None of these change what students see. They change how safely and quickly
**you** can change things. That is most of what "software engineering" means:
the code has to work today, and it also has to be easy to change next month
without breaking.

### Static vs. dynamic sites

A **static** site is a folder of files (HTML, CSS, JS) that a server hands to the
browser unchanged. All the logic runs in the student's browser. A **dynamic** site
also runs code on a server, usually with a database: logins, saved scores, a
teacher dashboard.

This game is static: questions are generated in the browser, and the only thing
it remembers (best scores) stays in that browser's `localStorage`. That is a big
advantage:

- **Free and simple hosting.** Any static host works (GitHub Pages, Netlify, Cloudflare Pages).
- **Nothing to hack.** There is no server or database to break into.
- **No student data.** You collect nothing, so privacy rules are easy to follow.

Start static. Add a server only when a feature truly needs one (see [Lesson 7](07-whats-next.md)).

## The history is the lesson

The project was rebuilt in small, separate commits. Run this in the project folder:

```bash
git log --oneline --reverse
```

| Commit                                       | What changed                                                | Lesson |
| -------------------------------------------- | ----------------------------------------------------------- | ------ |
| Add single-file prototype                    | The original, kept in `prototype/` for comparison           | 0      |
| Split the prototype into index.html, …       | HTML, CSS and JS in their own files + a tiny dev server     | 1      |
| Split main.js into ES modules and add ESLint | One module per job; ESLint proves nothing relies on globals | 2      |
| Format all source files with Prettier        | Formatting only, so later diffs stay readable               | 2      |
| Add unit and property tests …                | Tests + a seedable random generator                         | 3      |
| Add build script and GitHub Actions …        | CI/CD: test every push, deploy `main` to GitHub Pages       | 5      |
| Keep section ids as quoted strings …         | A real bug caught while writing these docs (see Lesson 3)   | 3      |

To see exactly what any commit changed: `git show <hash>`. Reading commits is
one of the fastest ways to learn a codebase.

## Why each step came in that order

1. **Separate files first, behavior unchanged.** When you restructure, change
   one thing at a time and confirm the app still works after each step. If
   something breaks, you know which step did it.
2. **Modules before tests.** You can only test a function you can import, and
   you can only import it once it lives in a module.
3. **Formatting in its own commit.** Formatting touches every line. Mixing it
   with real changes makes those changes impossible to review.
4. **Tests before automation.** CI just runs your checks on GitHub's computers.
   There has to be something to run first.

## Check

You understand this lesson if you can answer:

- Why is this game a static site, and what would make it dynamic?
- Why was the prototype kept in the repo?
- Why was formatting done in a separate commit?
