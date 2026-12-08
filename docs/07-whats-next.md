# Lesson 7: What comes next

This lesson is for planning. Each idea says what it is, why you might want it,
and what it costs. Choose based on what students and you actually need.

## Engineering improvements

### Type checking (start without a build step)

Most bugs in this codebase would be "passed the wrong kind of thing" bugs. You
can get type checking without changing tools: add `// @ts-check` at the top of a
file, describe shapes with JSDoc comments, and let VS Code underline mistakes:

```js
// @ts-check
/**
 * @typedef {{ skill: string, prompt: string, choices: string[], answer: number,
 *             explain: string, vis: object, rvis?: object }} Question
 */
/** @returns {Question} */
function s11_addsub() { ... }
```

Later, `tsc --noEmit` can check the whole project in CI. Moving to `.ts` files
is a bigger step, and it would require a build tool (next section).

### A bundler (Vite)

Right now the browser loads about 25 separate files. That's fine at this size.
A bundler like **Vite** combines and minifies them into one or two files, and
it's the standard tool once you want any of these:

- npm packages in the browser (a charting library, a math renderer like KaTeX);
- TypeScript `.ts` files;
- hundreds of modules, or a need for the fastest possible load on slow school Wi-Fi.

You add it when one of those becomes true, not before. Every tool is one more
thing to understand and keep updated.

### Accessibility

Math on screen is HTML (`<i>x</i>`, stacked fractions) and SVG. Screen readers
read SVG only through its `aria-label`, and the graphs' labels are generic
("Coordinate graph"). Describing each graph ("Line through (0, 2) with slope
3") would be a meaningful improvement. Keyboard play already works (1–4, Enter).

### Works offline (PWA)

A **service worker** can cache the site so it works without internet once
loaded. That's useful for Chromebooks on unreliable Wi-Fi. Moderate effort.

## Product features (need decisions first)

These are the features teachers usually ask for next. They're grouped by
whether they need a server.

**Still static (no server):**

- Print or export a worksheet from a set of generated questions (with an answer key).
- A "challenge link": encode the chapter, sections and a seed in the URL, so a
  whole class gets the **same** questions. The seeded generator from Lesson 3
  already makes this possible.
- More chapters (6, 7, …) following the same pattern.

**Needs a server and a database:**

- Student accounts, saved progress, class leaderboards.
- A teacher dashboard showing which skills each student misses.

A backend can be a hosted service (such as Supabase or Firebase) rather than a
server you run yourself, but it changes the project fundamentally. You'll need
sign-in, a data model, security rules, and backups.

### Student data and privacy: read this before building accounts

The moment the site stores anything about a student (a name, an email, a
score tied to a person), it is handling **student data**. For a school,
that brings in rules such as FERPA, COPPA for children under 13 (many
seventh graders), and California's student-privacy law (SOPIPA). Schools
usually require an approval process or a data-privacy agreement for tools
that collect student information.

Practical guidance:

1. **Talk to your school's administration or IT first**, before writing any
   code that stores student information.
2. **Prefer collecting nothing.** The current design (scores stay in the
   student's own browser) avoids the problem entirely.
3. If you need class-level data, consider **anonymous** approaches such as a
   class code plus a nickname, or using tools the school already approved,
   for example exporting results into Google Classroom.

This isn't legal advice. It's the checklist professionals run through
before building, because privacy is much harder to add later than to design
in from the start.

## Suggested next steps, in order

1. Do Lessons 1–6 and get the site live on GitHub Pages.
2. Add `// @ts-check` + a `Question` typedef to one chapter file.
3. Add Chapter 6 using the existing pattern.
4. Build the "challenge link" feature: it teaches URL parameters and reuses seeding.
5. Decide, with your school, whether accounts are worth it.
