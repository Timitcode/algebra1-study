/**
 * Talks to the Supabase database. Each function here calls the SQL function of
 * the same purpose in supabase/setup.sql.
 */
const SUPABASE_URL = 'https://txiddffoulpmjbepxsca.supabase.co';
// Publishable means it is meant to be public. The rules in setup.sql protect the
// data. Supabase's *secret* key is different and must never appear in this repo.
const PUBLISHABLE_KEY = 'sb_publishable_bTG27oTtWF_09cVKKrvnOw_pSxnBVH2';
const TIMEOUT_MS = 10_000;

const MESSAGES = {
  bad_nickname: 'Use 2–16 letters, numbers, spaces, - or _, starting with a letter or number.',
  class_not_found: "That class code wasn't found. Check it with your teacher.",
  class_full: 'This class is full. Ask your teacher.',
  nickname_taken: 'Someone in your class already has that nickname. Pick another.',
  not_joined: 'You are no longer in this class. Join again to keep playing with it.',
  too_many_rounds: "You've reached today's limit for saved rounds. Come back tomorrow!",
  bad_score: "This round couldn't be saved.",
};
const OFFLINE = "Can't reach the leaderboard right now. You can keep playing without it.";

/** An error whose message is safe and helpful to show to a student. */
export class ApiError extends Error {
  constructor(code) {
    super(MESSAGES[code] ?? OFFLINE);
    this.code = MESSAGES[code] ? code : 'offline';
  }
}

async function call(name, args) {
  let res, body;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: PUBLISHABLE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await res.text();
    body = text ? JSON.parse(text) : null;
  } catch (e) {
    console.error(e);
    throw new ApiError('offline');
  }
  if (!res.ok) {
    console.error(name, res.status, body);
    throw new ApiError(body?.message);
  }
  return body;
}

export const joinClass = (code, nickname) =>
  call('join_class', { p_code: code, p_nickname: nickname });
export const leaveClass = (token) => call('leave_class', { p_token: token });
export const getLeaderboard = (token, chapter) =>
  call('get_leaderboard', { p_token: token, p_chapter: chapter });
export const submitScore = (token, r) =>
  call('submit_score', {
    p_token: token,
    p_chapter: r.chapter,
    p_questions: r.questions,
    p_time_limit: r.limit,
    p_correct: r.correct,
    p_score: r.score,
  });
