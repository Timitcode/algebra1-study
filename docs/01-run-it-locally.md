# Lesson 1: Run it on your computer

## The idea

You need three tools:

- **Node.js** runs JavaScript outside the browser. We use it for the dev server,
  the tests and the build. The website itself does not need Node; browsers run it.
- **npm** comes with Node. It installs the project's tools (ESLint and Prettier)
  into `node_modules/` and runs the commands listed under `"scripts"` in
  `package.json`.
- **A dev server** serves the project folder over HTTP at `http://localhost:5173`.

Why not just double-click `index.html`? Because the page loads its code as **ES
modules** (`<script type="module">`), and browsers refuse to load modules from
`file://` URLs for security reasons. Real pages are always served over HTTP, so
we do the same locally. `scripts/serve.js` is a complete web server in about 50
lines. Read it: it shows that a static server only does three things:

1. Map the URL path to a file on disk (and refuse `..` tricks).
2. Read the file.
3. Send it with the right `Content-Type`, so the browser knows it is HTML, CSS or JS.

## Do it

1. Install **Node.js 22 or newer** (the LTS version) from https://nodejs.org.
   Check it worked:

   ```bash
   node -v    # v22.x or newer
   npm -v
   ```

2. Unzip the project and open a terminal in the folder (the one with `package.json`).

3. Install the tools:

   ```bash
   npm install
   ```

   This reads `devDependencies` in `package.json`, downloads ESLint and Prettier
   into `node_modules/`, and writes **`package-lock.json`**, which records the exact
   versions installed. **Commit that file** (Lesson 4): CI uses it to install the
   exact same versions you have.

4. Start the dev server:

   ```bash
   npm run dev
   ```

   Open http://localhost:5173. The terminal logs every file the browser
   requests, so you can watch the module graph load.

5. Make a small change. In `index.html`, change `Pick a chapter.` to something
   else, save, and refresh the browser. There is no build step during
   development: the browser runs your files directly.

6. Stop the server with `Ctrl + C`.

## The commands you will use every day

| Command           | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `npm run dev`     | Serve the project at http://localhost:5173                         |
| `npm test`        | Run all tests (about 5 seconds)                                    |
| `npm run lint`    | ESLint: find mistakes such as undefined names and unused variables |
| `npm run format`  | Prettier: rewrite files in the standard style                      |
| `npm run check`   | Lint + format check + tests: the same checks CI runs               |
| `npm run build`   | Copy the deployable files into `dist/`                             |
| `npm run preview` | Serve `dist/`, so you see exactly what will be deployed            |

## Check

- The game runs at http://localhost:5173 and you can play a round.
- `npm run check` ends with `# fail 0`.
- Open the browser's DevTools (F12) → **Network** tab and reload. You will see
  `main.js` load first, then the modules it imports, then their imports. That
  chain is the **module graph**.

## Go deeper

- Change the port: `PORT=3000 npm run dev` (macOS/Linux).
- Try `npm run build && npm run preview` and compare `dist/` with the project folder.
- Recommended editor: VS Code with the ESLint and Prettier extensions. They
  show lint errors as you type and format on save.
