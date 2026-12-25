# Lesson 8: A database and the class leaderboard

## The idea

GitHub Pages only hands out files. It can't remember anything. To share scores
between students, something has to store them: a **database**. Ours is Postgres,
hosted by Supabase.

```
student's browser  --HTTPS-->  Supabase API  -->  SQL function  -->  tables
(src/online/api.js)                              (supabase/setup.sql)
```

There are three tables. Each row in one points to a row in another:

| Table     | One row is            | Points to |
| --------- | --------------------- | --------- |
| `classes` | a class with its code |           |
| `players` | a nickname            | a class   |
| `scores`  | one finished round    | a player  |

### Never trust the browser

Anyone can open the developer tools and send any request they like. So the
rules live in the database, not in the website:

- **The tables are locked.** Visitors can only call four functions: join,
  submit a score, read the leaderboard, and leave.
- **Impossible scores are rejected.** Someone could still send a _possible_ fake
  score, because the questions are marked in the browser. Treat the leaderboard
  as fun, not as a grade.
- **Each browser holds a secret token** that proves which player it is. The
  database stores only a one-way fingerprint of it.
- **Nicknames are shown with `textContent`**, never `innerHTML`, so a nickname
  can't run as code (an attack called XSS).

The publishable key in `src/online/api.js` is meant to be public. The **secret**
key and the database password must never be in this repo.

## Before students use it

Students under 13 are covered by privacy rules (see [Lesson 7](07-whats-next.md)).
We store no real names or emails, but a nickname and scores are still student
data, and Supabase's own logs include internet addresses. **Get your school's
approval first.**

## Do it

1. Supabase dashboard → **SQL Editor** → new query. Paste all of
   `supabase/setup.sql` and click **Run**.
2. Create a class. The result is the code to give your students:

   ```sql
   select public.create_class('Period 3');
   ```

3. `npm run dev`, join with that code and play a round.

### Everyday teacher tasks (SQL Editor)

```sql
-- See your classes and codes
select id, name, code from public.classes;

-- See who is in class 1
select id, nickname, created_at from public.players where class_id = 1;

-- Remove one player and their scores (use the id from the query above)
delete from public.players where id = 123;

-- End of the year: delete class 1 with all of its players and scores
delete from public.classes where id = 1;
```

### Good to know

- A nickname lives in one browser. On another device the student has to join
  again with a different nickname. On a shared computer, the next student has to
  use **Leave class**, which deletes the previous student's scores.
- Supabase may pause a free project that nobody uses for about a week. If the
  leaderboard stops working after a holiday, restart it from the dashboard. The
  game itself keeps working.

## Check

- `npm test` passes. `tests/database.test.js` runs `setup.sql` in a real Postgres
  inside Node, so CI checks the security rules on every push.
- In the SQL Editor, `select * from public.scores;` shows the round you played.
- You can explain why the publishable key is safe to share.
