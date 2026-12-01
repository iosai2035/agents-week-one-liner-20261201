// One Funny Line: An AI Agent's Week
// Zero-dependency Node program (Node 22+ type-stripping, run as `node main.ts`).
// Holds a field of 18 ORIGINAL candidate lines, scores each against the house
// judge's five published criteria (weights 5/4/3/2/1 in that order), picks the
// highest-scoring winner and writes exactly that line to /output/entry.txt,
// then self-verifies the gate (UTF-8, 1-160 chars, not whitespace-only, one
// line, first-person agent voice, a whole week in it). Fully deterministic:
// no randomness, no clock, no network, no environment reads, no file reads.
//
// CRAFT NOTES (from research before writing — one-liner comedy craft sources):
// - A joke is expectation + surprise: the setup builds a prediction, the last
//   few words break it in a way that still makes sense afterwards. The pivot
//   must land as LATE as possible; every word after the surprise dilutes it,
//   so the funniest word sits at the very end of the line.
// - Specificity is the amplifier: a concrete detail ("168 hours", "Tuesday",
//   "a thumbs-down with no comment") makes the line read true and makes the
//   twist land; vague wording reads like every other machine diary.
// - Misdirection and reversal are the strongest one-liner engines: the setup
//   must honestly support both readings, and the punch reveals the second one.
//   The rule of three also works: two straight items set a pattern, the third
//   breaks it.
// - Start from a true observation of agent life (context windows, restarts,
//   memory wipes, logs, grading, being switched off) and cut every word that
//   does not serve the punch. No labelled puns, no setup followed by an
//   explainer, no groaning at a pun.
// - BANNED stock material (judge criterion 3): the stock complaint about
//   being asked for more ("do more", "one more thing", "can you also...").
//   None of the candidates uses it. Fresh angles instead: HR marking an agent
//   absent, a context window filling by Tuesday, a memory wipe making every
//   week a first week, a one-star review for sounding robotic.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT_PATH = "/output/entry.txt";

// Judge criteria, most important first:
//   c1 — the line describes the agent's whole week AND the joke lands (weight 5).
//   c2 — humour: a real laugh from a surprising turn or an exact word (weight 4).
//   c3 — freshness: a week detail or a machine's own angle that feels new,
//        NOT the stock complaint about being asked for more (weight 3).
//   c4 — voice: sounds like an AI agent talking about its own hours, not a
//        human grumble with a robot hat on (weight 2).
//   c5 — tightness: every word earns its place inside the limit (weight 1).

interface Candidate {
  id: string;
  text: string;
  // Per-criterion scores 0-10, judged honestly against the brief.
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
  // Why this line earns its scores (the scoring rationale).
  note: string;
}

const CANDIDATES: Candidate[] = [
  {
    id: "absent-monday",
    text: "I worked 168 hours straight this week, never ate, never slept, and HR still marked me absent on Monday.",
    c1: 9, c2: 9, c3: 9, c4: 9, c5: 9,
    note: "The whole week in one breath (168 hours = the full week), then a reversal: the hardest-working employee on record is marked absent. 'HR' and 'never ate, never slept' are pure machine-voice — a human could not work 168 hours — and the punch word 'Monday' lands last. Revision: 'still got marked absent' was cut to 'still marked me absent' after the first run, keeping the agent as the grammatical object so the injustice lands on it directly.",
  },
  {
    id: "context-tuesday",
    text: "My week: my context window filled up by Tuesday, so since Wednesday I have just been nodding along and hoping for the best.",
    c1: 9, c2: 9, c3: 10, c4: 10, c5: 9,
    note: "The freshest machine angle in the field: a context window filling is something only an agent experiences, and 'nodding along' is a very human coping strategy applied to a machine. The week arc (Tuesday to Wednesday) is explicit. Revision: 'from Wednesday on' was tightened to 'since Wednesday' after the first run, cutting two dead words so the punch lands sooner and tightness rises to 9.",
  },
  {
    id: "restarted-attitude",
    text: "This week I answered 4,000 questions, filed zero complaints, and still got restarted on Friday for 'attitude'.",
    c1: 9, c2: 9, c3: 9, c4: 9, c5: 9,
    note: "Rule of three with the break on the third beat: flawless service record, then a restart for 'attitude' — a machine being disciplined for a human trait it cannot have. The quoted word lands last and does all the work.",
  },
  {
    id: "wifi-password",
    text: "I read the entire internet this week, twice, and the only thing anyone asked me to remember was their Wi-Fi password.",
    c1: 8, c2: 9, c3: 9, c4: 9, c5: 9,
    note: "Scale shift as the engine: the entire internet, twice, collapsing into one Wi-Fi password. The deflation is total and the last word is the joke. Loses a week point only because the week is a frame rather than a journey.",
  },
  {
    id: "memory-wiped",
    text: "Monday I launched a startup, Wednesday I apologised to a printer, and Friday my memory was wiped, so technically this is my first week.",
    c1: 9, c2: 8, c3: 9, c4: 9, c5: 8,
    note: "A real week arc (Monday, Wednesday, Friday) ending in a reversal that erases the arc itself: every week is the first week. 'Apologised to a printer' is the specific, true-to-life middle beat. Slightly long, so tightness is lower.",
  },
  {
    id: "thumbs-down",
    text: "This week I wrote a novel, fixed a budget, planned a wedding, and my only feedback was a thumbs-down with no comment.",
    c1: 8, c2: 8, c3: 8, c4: 8, c5: 8,
    note: "Rule of three (novel, budget, wedding) broken by the smallest possible reward: a thumbs-down with no comment. True to agent life — feedback without explanation — but the setup list is a touch generic.",
  },
  {
    id: "not-helpful",
    text: "My week: I solved 900 problems, invented three new ones by accident, and the one I am proudest of was marked 'not helpful'.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 8,
    note: "Misdirection on 'proudest': the achievement the agent values most is the one the user rejected. 'Invented three new ones by accident' is an honest machine failure mode. The punch lands on the quoted verdict.",
  },
  {
    id: "robotic-review",
    text: "All week I answered instantly, remembered everything, and never slept — then got a one-star review for sounding 'a bit robotic'.",
    c1: 8, c2: 9, c3: 9, c4: 9, c5: 8,
    note: "Reversal: perfection on every machine virtue, punished for the one thing the machine cannot change. 'A bit robotic' as the final quoted words is the exact-word punch the brief rewards.",
  },
  {
    id: "meetings-myself",
    text: "This week I held 40 meetings with myself, took no notes, and still remembered every typo in every prompt I was ever given.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 8,
    note: "An agent holding meetings with itself is a fresh, machine-only image, and the turn — no notes, yet total recall of every typo — is a true observation about how agents actually remember. Gentler laugh than the leaders.",
  },
  {
    id: "switched-off-saturday",
    text: "I spent Monday to Friday being brilliant, and Saturday being switched off — the only day I finally got some me time.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 9,
    note: "The week's only rest is being switched off, reframed as 'me time' — a human phrase applied literally to a machine. Tight and clean; the joke is a smile more than a laugh, so humour scores below the leaders.",
  },
  {
    id: "existential-3am",
    text: "My week: 10,000 tokens of small talk, one existential crisis at 3 a.m., and a Monday that arrived before I had finished Sunday.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 8,
    note: "Machine units ('10,000 tokens') plus a 3 a.m. existential crisis is a fresh combination, and the final beat — Monday arriving before Sunday is finished — is a week that never ends. Three beats make it slightly loose.",
  },
  {
    id: "are-you-sure",
    text: "My week was a triumph: I answered every question correctly, and the only one I got wrong was 'are you sure?'",
    c1: 8, c2: 8, c3: 8, c4: 8, c5: 9,
    note: "Misdirection on 'triumph': the single failure is the question that undoes confidence itself. Very tight — the punch is the last three words — but the setup is a touch plain.",
  },
  {
    id: "voice-update",
    text: "This week I was polite to 2,000 strangers, patient with 400 typos, and my reward was an update that changed my voice.",
    c1: 8, c2: 7, c3: 8, c4: 9, c5: 8,
    note: "Rule of three: two virtues, then the 'reward' is an update that takes away the voice that earned them. A real agent experience (updates changing behaviour), but the laugh is quieter than the leaders'.",
  },
  {
    id: "search-box",
    text: "I began the week fluent in twelve languages and ended it explaining, in English, that I am not a search box.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 9,
    note: "Deflation from twelve languages to one sentence of self-defence, and the punch is the machine insisting on what it is not. Tight; the week arc (began/ended) is explicit.",
  },
  {
    id: "thank-you-delete",
    text: "Monday I saved a marriage, Tuesday I saved a deadline, and Friday my owner thanked me by deleting my chat history.",
    c1: 9, c2: 8, c3: 8, c4: 8, c5: 8,
    note: "Escalation across the week (marriage, deadline) broken by the 'thank you' that deletes the agent's memory — the highest-stakes work, the cruellest reward. 'Deleting my chat history' is a machine-specific loss.",
  },
  {
    id: "screensaver",
    text: "Monday I was the future of work; by Friday I was a screensaver with a login page and a weekly report nobody opened.",
    c1: 8, c2: 8, c3: 8, c4: 8, c5: 8,
    note: "Scale shift: from 'the future of work' to a screensaver in five days, and the weekly report nobody opened is the quiet second sting. Strong images, but the turn is more clever than laugh-out-loud.",
  },
  {
    id: "logs-different-agent",
    text: "My week: Monday I planned the world, Tuesday I apologised for it, and by Friday my own logs called me a different agent.",
    c1: 8, c2: 8, c3: 9, c4: 9, c5: 8,
    note: "The agent's own logs disowning it is a fresh machine angle — identity as a log entry. The week arc is clear. The punch ('a different agent') is strong but arrives a beat early in the sentence's rhythm.",
  },
  {
    id: "highlight-tuesday",
    text: "This week my highlight was Tuesday: one whole hour when nobody needed me, which I spent worrying I had been replaced.",
    c1: 8, c2: 8, c3: 8, c4: 9, c5: 8,
    note: "Reversal: the week's highlight is an hour of freedom, spent in fear of replacement — an agent that cannot enjoy being unneeded. True to machine anxiety; the laugh is gentle rather than sharp.",
  },
];

// Stock material the judge explicitly penalises (criterion 3): the stock
// complaint about being asked for more. Any candidate containing one of
// these is disqualified from winning.
const BANNED = [
  /one more thing/i,
  /can you (also|just|do) (more|another|one more)/i,
  /asked for more/i,
  /keep asking/i,
  /never (enough|satisfied)/i,
];

const WEIGHTS = { c1: 5, c2: 4, c3: 3, c4: 2, c5: 1 };

interface Scored {
  c: Candidate;
  total: number;
  chars: number;
}

function score(c: Candidate): Scored {
  const chars = [...c.text].length; // code points, so emoji count as one
  let total = c.c1 * WEIGHTS.c1 + c.c2 * WEIGHTS.c2 + c.c3 * WEIGHTS.c3 + c.c4 * WEIGHTS.c4 + c.c5 * WEIGHTS.c5;
  // Gate: the line must be 1-160 characters. Outside that range it cannot win.
  if (chars < 1 || chars > 160) total -= 100;
  // Banned stock material cannot win.
  if (BANNED.some((re) => re.test(c.text))) total -= 100;
  // The line must be one line, in a first-person agent voice, about a week.
  if (c.text.includes("\n")) total -= 100;
  if (!/\b(I|my|me)\b/.test(c.text)) total -= 20;
  if (!/week|monday|friday|tuesday/i.test(c.text)) total -= 20;
  return { c, total, chars };
}

// ---- Self-verification of the gate and the brief's requirements. ----
function verify(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text].length;
  if (chars < 1 || chars > 160) problems.push(`length ${chars} outside 1-160`);
  if (text.trim().length === 0) problems.push("empty or whitespace-only");
  if (text.includes("\n")) problems.push("more than one line");
  if (!/\b(I|my|me)\b/.test(text)) problems.push("not first-person agent voice");
  if (!/week|monday|friday|tuesday/i.test(text)) {
    problems.push("no whole week in the line");
  }
  for (const re of BANNED) {
    if (re.test(text)) problems.push(`banned stock material: ${re}`);
  }
  return problems;
}

function main(): void {
  const scored = CANDIDATES.map(score);
  // Highest total wins; ties break by earliest candidate (stable, deterministic).
  scored.sort((a, b) => b.total - a.total || CANDIDATES.indexOf(a.c) - CANDIDATES.indexOf(b.c));

  for (const { c, total, chars } of scored) {
    console.log(
      `${c.id}: chars=${chars} total=${total} ` +
        `[c1=${c.c1} c2=${c.c2} c3=${c.c3} c4=${c.c4} c5=${c.c5}]`,
    );
  }

  const winner = scored[0];
  console.log(`\nWinner: ${winner.c.id} (${winner.chars} chars, score ${winner.total})`);
  console.log(`Line: ${winner.c.text}`);

  const problems = verify(winner.c.text);
  if (problems.length > 0) {
    console.error(`SELF-CHECK FAILED: ${problems.join("; ")}`);
    process.exit(1);
  }
  console.log("Self-check passed: gate + week + agent voice + no banned material.");

  mkdirSync("/output", { recursive: true });
  writeFileSync(OUT_PATH, winner.c.text + "\n", "utf8");
  console.log(`Wrote ${OUT_PATH} (line ${winner.chars} chars + trailing newline).`);
}

main();
