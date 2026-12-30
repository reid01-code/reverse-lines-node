// Reverse the lines of a text file (Node 22, standard library only).
//
// Usage: node main.ts <input-file>   (result on stdout)
// With no argument, stdin is read instead, as a fallback.
//
// Lines are split on \n; a trailing \n terminates the last line rather
// than starting an extra empty one, and a final line without \n is still
// a line. Output is the lines in reverse order, joined by single \n
// separators with a trailing newline after the last line. Empty input
// produces empty output. Everything is done on raw bytes, so UTF-8
// content and any \r inside a line pass through exactly as read.
// Sized for up to 1,000,000 lines / 64 MiB: one pass to find line ranges,
// one pre-sized output buffer, no per-line string allocation. A single
// line therefore comes back unchanged apart from its trailing newline.

import { readFileSync } from "node:fs";

// The only structural byte; everything else is line content.
const NEWLINE = 0x0a;

function reverseLines(input: Buffer): Buffer {
  if (input.length === 0) return Buffer.alloc(0);

  // Line ranges [start, end), excluding the \n separators.
  const starts: number[] = [];
  const ends: number[] = [];
  let pos = 0;
  for (;;) {
    const nl = input.indexOf(NEWLINE, pos);
    if (nl === -1) {
      starts.push(pos);
      ends.push(input.length);
      break;
    }
    starts.push(pos);
    ends.push(nl);
    pos = nl + 1;
    if (pos === input.length) break; // trailing newline: no extra line
  }

  // Output length: every line plus one \n after it.
  let outBytes = 0;
  for (let i = 0; i < starts.length; i++) {
    outBytes += ends[i]! - starts[i]! + 1;
  }
  const out = Buffer.allocUnsafe(outBytes);
  let at = 0;
  for (let i = starts.length - 1; i >= 0; i--) {
    const len = ends[i]! - starts[i]!;
    input.copy(out, at, starts[i]!, ends[i]!);
    at += len;
    out[at++] = NEWLINE;
  }
  return out;
}

// --------------------------------------------------------------------- IO
const inputPath: string | undefined = process.argv[2];

if (inputPath !== undefined) {
  process.stdout.write(reverseLines(readFileSync(inputPath)));
} else {
  const chunks: Buffer[] = [];
  process.stdin.on("data", (chunk: Buffer) => chunks.push(chunk));
  process.stdin.on("end", () => {
    process.stdout.write(reverseLines(Buffer.concat(chunks)));
  });
}
