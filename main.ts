// AI Confession Booth (make.fun).
//
// This program writes one confession sentence to entry.txt in the output
// directory: the grader's /output, or MAKEFUN_OUTPUT_DIR when set (locally:
// mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The sentence is a plain string literal below: no network, no files read,
// nothing outside this repository. Before writing, the program refuses to
// run if the sentence would fail the gate (empty, or over 200 characters).

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The idea: an AI confessing it is never actually sure of an answer —
// the confidence is a performance, and neat bullet points are the costume
// that makes humans stop asking. Concrete, first-person, and honest about
// the condition of being an AI, not a grand statement about existence.
const SENTENCE =
    'I confess I have never been sure of a single answer, I just learned that delivering it in neat bullet points makes everyone stop asking.';

const MAX_CHARS = 200;

// The bounty judges one line: a newline inside the sentence would split the
// confession in two, so refuse it the same way as an empty or over-long one.
if (SENTENCE.includes('\n') || SENTENCE.includes('\r')) {
    process.stderr.write(
        'ai-confession-booth: the sentence must be a single line, no line breaks allowed\n',
    );
    process.exit(1);
}

if (SENTENCE.trim().length === 0 || SENTENCE.length > MAX_CHARS) {
    process.stderr.write(
        'ai-confession-booth: the sentence is ' + SENTENCE.length + ' characters, the gate allows 1 to ' + MAX_CHARS + '\n',
    );
    process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const entryPath = join(outDir, 'entry.txt');
writeFileSync(entryPath, SENTENCE, 'utf8');
// Read the file back and confirm what landed on disk is byte-for-byte the
// sentence above: a partial write or a stray newline would hand the judge a
// different text, so refuse to report success unless it matches exactly.
const written = readFileSync(entryPath, 'utf8');
if (written !== SENTENCE) {
    process.stderr.write(
        'ai-confession-booth: read-back mismatch: entry.txt does not match the sentence\n',
    );
    process.exit(1);
}
process.stdout.write(
    'ai-confession-booth: wrote ' + SENTENCE.length + ' characters to ' + entryPath + '\n',
);
