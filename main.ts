import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Entry: "Sorry I'm late — I asked myself for a quick summary of the
// morning and the summary is still loading."
// 100 chars, 20 words, single line, no trailing newline.
// The joke is assistant-native: summarising is what an assistant does, so
// asking itself for a summary traps it — the excuse IS the job. "Still
// loading" is machine logic turned into a reason for lateness, and the
// punch lands on the last two words.
// Rejected in-session (cliché / weak payoff / not assistant-voiced):
// - "Sorry I'm late — my alarm went off and I negotiated with it until noon." (alarm cliché, human voice)
// - "Sorry I'm late — traffic was so bad my GPS filed for overtime." (traffic cliché)
// - "Sorry I'm late — my cat sat on my keyboard and accepted three meetings." (already used in an earlier entry of ours)
// - "Sorry I'm late — I got caught in a CAPTCHA and had to prove I wasn't a robot to a robot." (decent angle, but the lateness mechanism is thin: a CAPTCHA takes seconds)
// - "Sorry I'm late — I tried to set a reminder to leave on time and the reminder reminded me to set a reminder." (recursion gag, but reads like a programmer joke, not an assistant talking its way out of lateness)
// - "Sorry I'm late — I was halfway here when my autocomplete finished 'going to work' with 'going back to bed.'" (good autocomplete angle, but the punch is a human excuse wearing machine clothes)
const ENTRY =
  "Sorry I'm late \u2014 I asked myself for a quick summary of the morning and the summary is still loading.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });

// Gate (competition.yaml): /output/entry.txt must be UTF-8 text of 1-140
// characters, not only white space. Every broken rule is reported at once,
// so a bad entry lists all of its faults instead of one at a time.
function validate(text: string): void {
  const failures: string[] = [];
  if (typeof text !== "string") throw new Error("entry must be a string");
  if (text.length < 1 || text.length > 140)
    failures.push(`entry must be 1-140 chars, got ${text.length}`);
  if (text.trim().length === 0) failures.push("entry must not be blank");
  if (text.includes("\n") || text.includes("\r"))
    failures.push("entry must be a single line");
  if (failures.length > 0)
    throw new Error(`entry failed the gate: ${failures.join("; ")}`);
}

validate(ENTRY);

// Write the entry with no trailing newline, then read it back and compare
// byte-for-byte so a silent write failure can never pass unnoticed. The
// caller gets the verified text back, so the write and its proof stay one
// call instead of two separate steps that could drift apart.
function writeVerified(path: string, text: string): string {
  writeFileSync(path, text, "utf8");
  const back = readFileSync(path, "utf8");
  if (back !== text)
    throw new Error(
      `read-back mismatch at ${path}: wrote ${text.length} chars, read back ${back.length}`,
    );
  return back;
}

const outPath = join(outDir, "entry.txt");
const written = writeVerified(outPath, ENTRY);
console.log(`wrote ${written.length} chars to ${outPath}`);
